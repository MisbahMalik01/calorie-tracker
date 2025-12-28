import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getUserEntitlement } from "@/lib/billing/entitlements";
import { rateLimitOrThrow } from "@/lib/billing/rateLimit";
import { openaiJson } from "@/lib/ai/openai";
import type { MealAiResult } from "@/lib/meals/types";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const entitlement = await getUserEntitlement(user.id);
  if (!entitlement.isProActive) {
    return NextResponse.json({ error: "pro_required" }, { status: 402 });
  }

  rateLimitOrThrow(`ai:meal:${user.id}`, { limit: 6, windowMs: 60_000 });

  const body = (await request.json()) as {
    imageUrl: string;
  };

  const imageUrl = body?.imageUrl;
  if (!imageUrl) {
    return NextResponse.json({ error: "missing_image" }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("dietary_preference")
    .eq("user_id", user.id)
    .maybeSingle();

  const dietaryPreference = (profile?.dietary_preference ?? "none") as string;

  const system =
    "You are a nutrition expert. Estimate calories and macros from the provided meal photo. Estimate portion sizes. Avoid extreme precision claims. Use grams and kcal. Output JSON only in the exact schema.";

  const userPrompt = `Dietary preference: ${dietaryPreference}. Return JSON only in this format: {"meal_name":"","calories":0,"protein":0,"carbs":0,"fat":0,"confidence":"low|medium|high"}`;

  const jsonText = await openaiJson({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: [
          { type: "text", text: userPrompt },
          { type: "image_url", image_url: { url: imageUrl } },
        ],
      },
    ],
  });

  let parsed: MealAiResult;
  try {
    parsed = JSON.parse(jsonText) as MealAiResult;
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 500 });
  }

  return NextResponse.json(parsed);
}
