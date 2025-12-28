import type { UserProfile } from "@/lib/onboarding/types";

export const onboardingSteps = [
  "sex",
  "age",
  "height",
  "weight",
  "activity",
  "goal",
  "diet",
] as const;

export type OnboardingStep = (typeof onboardingSteps)[number];

export function firstIncompleteOnboardingStep(profile: UserProfile | null): OnboardingStep | null {
  if (!profile) return "sex";

  if (!profile.sex) return "sex";
  if (!profile.age) return "age";
  if (!profile.height_cm) return "height";
  if (!profile.weight_kg) return "weight";
  if (!profile.activity_level) return "activity";
  if (!profile.goal) return "goal";
  if (!profile.dietary_preference) return "diet";

  return null;
}

export function onboardingPathForStep(step: OnboardingStep) {
  return `/onboarding/${step}`;
}
