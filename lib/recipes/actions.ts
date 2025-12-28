"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/requireUser";

export async function saveRecipe(args: {
  ingredients: string[];
  recipeName: string;
  whyThisDish: string;
  steps: string[];
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}) {
  const { supabase, user } = await requireUser();

  await supabase.from("recipes").insert({
    user_id: user.id,
    ingredients: { items: args.ingredients, servings: args.servings, why: args.whyThisDish },
    recipe_name: args.recipeName,
    steps: args.steps,
    calories: Math.round(args.calories),
    protein: args.protein,
    carbs: args.carbs,
    fat: args.fat,
  });

  redirect("/dashboard");
}
