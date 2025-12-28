export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

export type MealAiResult = {
  meal_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: "low" | "medium" | "high";
};
