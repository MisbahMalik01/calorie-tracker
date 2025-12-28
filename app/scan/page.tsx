import { requireUser } from "@/lib/auth/requireUser";
import { requireProAccess } from "@/lib/billing/requirePro";
import { MealScanFlow } from "@/components/MealScanFlow";

export default async function ScanPage() {
  const { user } = await requireUser();
  await requireProAccess(user.id);

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Meal scan
          </h1>
          <p className="text-sm leading-6 text-zinc-600">
            Take a photo, review the estimate, then edit if needed.
          </p>
        </div>

        <MealScanFlow userId={user.id} />
      </div>
    </div>
  );
}
