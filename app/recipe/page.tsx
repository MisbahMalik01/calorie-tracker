import { requireUser } from "@/lib/auth/requireUser";
import { requireProAccess } from "@/lib/billing/requirePro";
import { RecipeFlow } from "@/components/RecipeFlow";

export default async function RecipePage() {
  const { user } = await requireUser();
  await requireProAccess(user.id);

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Recipe generator
          </h1>
          <p className="text-sm leading-6 text-zinc-600">
            Enter ingredients, generate a recipe, then edit if needed.
          </p>
        </div>

        <RecipeFlow userId={user.id} />
      </div>
    </div>
  );
}
