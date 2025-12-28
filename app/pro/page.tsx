import Link from "next/link";
import { requireUser } from "@/lib/auth/requireUser";
import { getUserEntitlement } from "@/lib/billing/entitlements";
import { startProCheckout } from "@/lib/billing/stripeActions";

export default async function ProPage() {
  const { user } = await requireUser();
  const entitlement = await getUserEntitlement(user.id);

  const trialEndsLabel = entitlement.trialEndsAt
    ? new Date(entitlement.trialEndsAt).toLocaleDateString()
    : null;

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Pro required
          </h1>
          <p className="text-sm leading-6 text-zinc-600">
            Meal photo analysis and recipe generation are available on Pro.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
          <div className="text-sm text-zinc-600">Your status</div>
          <div className="mt-1 text-base font-medium text-zinc-900">
            {entitlement.subscriptionStatus === "pro" ? "Pro" : "Free"}
          </div>
          {trialEndsLabel ? (
            <div className="mt-1 text-sm text-zinc-600">
              Trial ends: {trialEndsLabel}
            </div>
          ) : null}
        </div>

        <form action={startProCheckout}>
          <button className="flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-900 px-4 text-base font-medium text-white">
            Subscribe ($7.99/month)
          </button>
        </form>

        <Link href="/dashboard" className="text-center text-sm text-zinc-700 underline">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
