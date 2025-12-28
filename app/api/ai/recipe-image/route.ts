import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getUserEntitlement } from "@/lib/billing/entitlements";
import { rateLimitOrThrow } from "@/lib/billing/rateLimit";
import { openaiJson } from "@/lib/ai/openai";
import type { RecipeAiResult } from "@/lib/recipes/types";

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

  rateLimitOrThrow(`ai:recipe_img:${user.id}`, { limit: 3, windowMs: 60_000 });

  const body = (await request.json()) as {
    imageUrl: string;
    servings: number;
  };

  const imageUrl = body?.imageUrl;
  const servings = Math.min(6, Math.max(1, Number(body?.servings ?? 2)));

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
    "You are a helpful chef and nutrition assistant. From a fridge/pantry photo, identify visible ingredients. Then propose a simple recipe using mostly those ingredients. If a common staple is missing (salt, pepper, oil), you may suggest it but must clearly label it as missing. Respect dietary preference. Keep steps short and clear. Return JSON only.";

  const userPrompt = `Dietary preference: ${dietaryPreference}. Servings: ${servings}. Return JSON only with: {"ingredients":[""],"recipe_name":"","why_this_dish":"","steps":[""],"servings":${servings},"calories":0,"protein":0,"carbs":0,"fat":0}. Macros are per serving.`;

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

  let parsed: RecipeAiResult;
  try {
    parsed = JSON.parse(jsonText) as RecipeAiResult;
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 500 });
  }

  return NextResponse.json(parsed);
}
