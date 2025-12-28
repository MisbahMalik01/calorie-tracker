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

  rateLimitOrThrow(`ai:recipe:${user.id}`, { limit: 4, windowMs: 60_000 });

  const body = (await request.json()) as {
    ingredients: string[];
    servings: number;
  };

  const ingredients = (body?.ingredients ?? []).map((s) => String(s).trim()).filter(Boolean);
  const servings = Math.min(6, Math.max(1, Number(body?.servings ?? 1)));

  if (!ingredients.length) {
    return NextResponse.json({ error: "missing_ingredients" }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("dietary_preference")
    .eq("user_id", user.id)
    .maybeSingle();

  const dietaryPreference = (profile?.dietary_preference ?? "none") as string;

  const system =
    "You are a helpful chef and nutrition assistant. Generate a simple recipe using only the provided ingredients when possible. If a common ingredient is missing (salt, pepper, oil), you may suggest it but must explicitly mention it is missing. Respect dietary preference. Keep steps short and clear. Avoid long essays. Return JSON only.";

  const userPrompt = `Dietary preference: ${dietaryPreference}. Ingredients: ${ingredients.join(
    ", ",
  )}. Servings: ${servings}. Return JSON only with: {"ingredients":[""],"recipe_name":"","why_this_dish":"","steps":[""],"servings":${servings},"calories":0,"protein":0,"carbs":0,"fat":0}. "ingredients" must list what you used from the provided list (do not invent uncommon items). Macros are per serving.`;

  const jsonText = await openaiJson({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: userPrompt },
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
