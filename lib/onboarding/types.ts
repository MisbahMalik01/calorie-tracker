export type UserProfile = {
  user_id: string;
  sex: string | null;
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  activity_level: string | null;
  goal: string | null;
  dietary_preference: string | null;
  daily_calorie_target: number | null;
  daily_protein_target: number | null;
};
