import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Calorie tracking, without the friction.
          </h1>
          <p className="text-base leading-7 text-zinc-600">
            Snap a meal photo for a macro estimate, or scan your fridge to get a
            simple recipe.
          </p>
        </div>

        <Link
          href="/login"
          className="flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-900 px-4 text-base font-medium text-white"
        >
          Get started
        </Link>

        <p className="text-sm leading-6 text-zinc-500">
          Pro features include meal photo analysis and recipe generation.
        </p>
      </div>
    </div>
  );
}
