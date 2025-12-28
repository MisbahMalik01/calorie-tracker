export type Sex = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active";
export type Goal = "lose_fat" | "maintain" | "gain_muscle";

export function activityFactor(level: ActivityLevel) {
  switch (level) {
    case "sedentary":
      return 1.2;
    case "light":
      return 1.375;
    case "moderate":
      return 1.55;
    case "active":
      return 1.725;
  }
}

export function goalAdjustmentKcal(goal: Goal) {
  switch (goal) {
    case "lose_fat":
      return -500;
    case "maintain":
      return 0;
    case "gain_muscle":
      return 400;
  }
}

export function mifflinStJeorBmr(args: {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
}) {
  const base = 10 * args.weightKg + 6.25 * args.heightCm - 5 * args.age;
  return args.sex === "male" ? base + 5 : base - 161;
}

export function dailyCalorieTarget(args: {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}) {
  const bmr = mifflinStJeorBmr(args);
  const tdee = bmr * activityFactor(args.activityLevel);
  const adjusted = tdee + goalAdjustmentKcal(args.goal);
  return Math.round(adjusted);
}

export function dailyProteinTargetGrams(args: {
  weightKg: number;
  goal: Goal;
}) {
  const perKg = args.goal === "gain_muscle" ? 2.0 : args.goal === "lose_fat" ? 1.8 : 1.6;
  return Math.round(args.weightKg * perKg);
}
