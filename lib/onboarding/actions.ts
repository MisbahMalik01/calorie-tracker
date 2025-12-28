"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  dailyCalorieTarget,
  dailyProteinTargetGrams,
  type ActivityLevel,
  type Goal,
  type Sex,
} from "@/lib/nutrition/targets";
import { onboardingPathForStep } from "@/lib/onboarding/steps";

async function authed() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function saveSex(formData: FormData) {
  const { supabase, user } = await authed();
  const sex = String(formData.get("sex") ?? "") as Sex;

  await supabase
    .from("user_profiles")
    .update({ sex })
    .eq("user_id", user.id);

  redirect(onboardingPathForStep("age"));
}

export async function saveAge(formData: FormData) {
  const { supabase, user } = await authed();
  const age = Number(formData.get("age"));

  await supabase
    .from("user_profiles")
    .update({ age })
    .eq("user_id", user.id);

  redirect(onboardingPathForStep("height"));
}

export async function saveHeight(formData: FormData) {
  const { supabase, user } = await authed();
  const heightCm = Number(formData.get("height_cm"));

  await supabase
    .from("user_profiles")
    .update({ height_cm: heightCm })
    .eq("user_id", user.id);

  redirect(onboardingPathForStep("weight"));
}

export async function saveWeight(formData: FormData) {
  const { supabase, user } = await authed();
  const weightKg = Number(formData.get("weight_kg"));

  await supabase
    .from("user_profiles")
    .update({ weight_kg: weightKg })
    .eq("user_id", user.id);

  redirect(onboardingPathForStep("activity"));
}

export async function saveActivity(formData: FormData) {
  const { supabase, user } = await authed();
  const activityLevel = String(formData.get("activity_level") ?? "") as ActivityLevel;

  await supabase
    .from("user_profiles")
    .update({ activity_level: activityLevel })
    .eq("user_id", user.id);

  redirect(onboardingPathForStep("goal"));
}

export async function saveGoal(formData: FormData) {
  const { supabase, user } = await authed();
  const goal = String(formData.get("goal") ?? "") as Goal;

  await supabase
    .from("user_profiles")
    .update({ goal })
    .eq("user_id", user.id);

  redirect(onboardingPathForStep("diet"));
}

export async function saveDietaryPreference(formData: FormData) {
  const { supabase, user } = await authed();
  const dietaryPreference = String(formData.get("dietary_preference") ?? "");

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("sex, age, height_cm, weight_kg, activity_level, goal")
    .eq("user_id", user.id)
    .single();

  const sex = (profile?.sex ?? null) as Sex | null;
  const age = (profile?.age ?? null) as number | null;
  const heightCm = (profile?.height_cm ?? null) as number | null;
  const weightKg = (profile?.weight_kg ?? null) as number | null;
  const activityLevel = (profile?.activity_level ?? null) as ActivityLevel | null;
  const goal = (profile?.goal ?? null) as Goal | null;

  const dailyCalories =
    sex && age && heightCm && weightKg && activityLevel && goal
      ? dailyCalorieTarget({
          sex,
          age,
          heightCm,
          weightKg,
          activityLevel,
          goal,
        })
      : null;

  const dailyProtein = weightKg && goal ? dailyProteinTargetGrams({ weightKg, goal }) : null;

  await supabase
    .from("user_profiles")
    .update({
      dietary_preference: dietaryPreference,
      daily_calorie_target: dailyCalories,
      daily_protein_target: dailyProtein,
    })
    .eq("user_id", user.id);

  redirect("/dashboard");
}
