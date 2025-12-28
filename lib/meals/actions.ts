"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/requireUser";
import type { MealSlot } from "@/lib/meals/types";

export async function saveMeal(args: {
  imageUrl: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: string;
  consumedAtIso: string;
  mealSlot: MealSlot;
}) {
  const { supabase, user } = await requireUser();

  await supabase.from("meals").insert({
    user_id: user.id,
    image_url: args.imageUrl,
    calories: Math.round(args.calories),
    protein: args.protein,
    carbs: args.carbs,
    fat: args.fat,
    confidence: args.confidence,
    consumed_at: args.consumedAtIso,
    meal_type: args.mealSlot,
  });

  redirect("/dashboard");
}
