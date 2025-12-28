import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/requireUser";
import { getUserProfile } from "@/lib/onboarding/getProfile";
import {
  firstIncompleteOnboardingStep,
  onboardingPathForStep,
} from "@/lib/onboarding/steps";

export default async function OnboardingIndexPage() {
  const { user } = await requireUser();
  const profile = await getUserProfile(user.id);
  const nextStep = firstIncompleteOnboardingStep(profile);

  if (nextStep) {
    redirect(onboardingPathForStep(nextStep));
  }

  redirect("/dashboard");
}
