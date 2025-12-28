import { requireUser } from "@/lib/auth/requireUser";

export default async function HistoryPage() {
  await requireUser();

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          History
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Your meals and recipes will appear here.
        </p>
      </div>
    </div>
  );
}
