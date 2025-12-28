import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/lib/onboarding/types";

export async function getUserProfile(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("user_profiles")
    .select(
      "user_id, sex, age, height_cm, weight_kg, activity_level, goal, dietary_preference, daily_calorie_target, daily_protein_target",
    )
    .eq("user_id", userId)
    .maybeSingle();

  return (data ?? null) as UserProfile | null;
}
