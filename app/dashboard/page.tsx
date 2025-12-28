import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/requireUser";
import { getUserProfile } from "@/lib/onboarding/getProfile";
import {
  firstIncompleteOnboardingStep,
  onboardingPathForStep,
} from "@/lib/onboarding/steps";

export default async function DashboardPage() {
  const { user } = await requireUser();
  const profile = await getUserProfile(user.id);
  const nextStep = firstIncompleteOnboardingStep(profile);

  if (nextStep) {
    redirect(onboardingPathForStep(nextStep));
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Today
          </h1>
          <p className="text-sm text-zinc-600">Signed in as {user.email}</p>
        </div>

        <div className="grid gap-3">
          <Link
            href="/scan"
            className="flex h-14 items-center justify-between rounded-2xl bg-white px-4 ring-1 ring-zinc-200"
          >
            <span className="text-base font-medium text-zinc-900">
              Upload meal photo
            </span>
            <span className="text-sm text-zinc-500">→</span>
          </Link>

          <Link
            href="/recipe"
            className="flex h-14 items-center justify-between rounded-2xl bg-white px-4 ring-1 ring-zinc-200"
          >
            <span className="text-base font-medium text-zinc-900">
              Upload fridge photo
            </span>
            <span className="text-sm text-zinc-500">→</span>
          </Link>

          <Link
            href="/recipe"
            className="flex h-14 items-center justify-between rounded-2xl bg-white px-4 ring-1 ring-zinc-200"
          >
            <span className="text-base font-medium text-zinc-900">
              Add ingredients manually
            </span>
            <span className="text-sm text-zinc-500">→</span>
          </Link>
        </div>

        <div className="flex items-center justify-between text-sm">
          <Link href="/history" className="text-zinc-700 underline">
            History
          </Link>
          <Link href="/settings" className="text-zinc-700 underline">
            Settings
          </Link>
        </div>
      </div>
    </div>
  );
}
