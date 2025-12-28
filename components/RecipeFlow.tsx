"use client";

import { useMemo, useState, useTransition } from "react";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import type { RecipeAiResult } from "@/lib/recipes/types";
import { saveRecipe } from "@/lib/recipes/actions";
import { compressImageToJpeg } from "@/lib/images/compress";
import { uploadFridgeImage } from "@/lib/storage/upload";

type Props = {
  userId?: string;
};

export function RecipeFlow({ userId }: Props) {
  const [mode, setMode] = useState<"manual" | "photo">("manual");
  const [rawIngredients, setRawIngredients] = useState("");
  const [servings, setServings] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ai, setAi] = useState<RecipeAiResult | null>(null);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [isSaving, startSaving] = useTransition();

  const ingredients = useMemo(
    () =>
      rawIngredients
        .split(/\n|,/)
        .map((s) => s.trim())
        .filter(Boolean),
    [rawIngredients],
  );

  async function onPickPhoto(file: File) {
    setError(null);
    setAi(null);
    setPhotoUrl(null);

    setUploading(true);
    try {
      if (!userId) {
        throw new Error("Missing user id");
      }
      const compressed = await compressImageToJpeg(file, { maxWidth: 1280, quality: 0.82 });
      const uploaded = await uploadFridgeImage({ file: compressed, userId });
      setPhotoUrl(uploaded.publicUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function generate() {
    setError(null);
    setLoading(true);
    setAi(null);

    try {
      const res = await fetch(mode === "photo" ? "/api/ai/recipe-image" : "/api/ai/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body:
          mode === "photo"
            ? JSON.stringify({ imageUrl: photoUrl, servings })
            : JSON.stringify({ ingredients, servings }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `AI request failed (${res.status})`);
      }

      const data = (await res.json()) as RecipeAiResult;
      setAi(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI failed");
    } finally {
      setLoading(false);
    }
  }

  function updateNumber(key: "calories" | "protein" | "carbs" | "fat", value: string) {
    if (!ai) return;
    const num = Number(value);
    setAi({ ...ai, [key]: Number.isFinite(num) ? num : 0 });
  }

  function updateSteps(index: number, value: string) {
    if (!ai) return;
    const next = [...ai.steps];
    next[index] = value;
    setAi({ ...ai, steps: next });
  }

  async function onSave() {
    if (!ai) return;

    startSaving(async () => {
      await saveRecipe({
        ingredients: ai.ingredients?.length ? ai.ingredients : ingredients,
        recipeName: ai.recipe_name,
        whyThisDish: ai.why_this_dish,
        steps: ai.steps,
        servings: ai.servings ?? servings,
        calories: ai.calories,
        protein: ai.protein,
        carbs: ai.carbs,
        fat: ai.fat,
      });
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-zinc-700">Ingredients</div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("manual");
                  setError(null);
                }}
                className={`h-9 rounded-2xl px-3 text-sm font-medium ring-1 ${
                  mode === "manual"
                    ? "bg-zinc-900 text-white ring-zinc-900"
                    : "bg-white text-zinc-900 ring-zinc-200"
                }`}
              >
                Manual
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("photo");
                  setError(null);
                }}
                className={`h-9 rounded-2xl px-3 text-sm font-medium ring-1 ${
                  mode === "photo"
                    ? "bg-zinc-900 text-white ring-zinc-900"
                    : "bg-white text-zinc-900 ring-zinc-200"
                }`}
              >
                Photo
              </button>
            </div>
          </div>

          {mode === "manual" ? (
            <label className="flex w-full flex-col gap-2 text-sm font-medium text-zinc-700">
              <span>Enter ingredients (comma or new line)</span>
              <textarea
                className="min-h-28 w-full rounded-2xl bg-white px-4 py-3 text-base text-zinc-900 ring-1 ring-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                placeholder="eggs, tomatoes, olive oil\nspinach"
                value={rawIngredients}
                onChange={(e) => setRawIngredients(e.target.value)}
              />
            </label>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="text-sm font-medium text-zinc-700">Fridge / pantry photo</div>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onPickPhoto(f);
                }}
              />

              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoUrl}
                  alt="Fridge"
                  className="w-full rounded-2xl object-cover ring-1 ring-zinc-200"
                />
              ) : null}
            </div>
          )}

          <TextField
            label="Servings"
            type="number"
            inputMode="numeric"
            min={1}
            max={6}
            value={String(servings)}
            onChange={(e) => setServings(Number(e.target.value || 1))}
          />

          <Button
            type="button"
            onClick={generate}
            disabled={
              loading ||
              uploading ||
              (mode === "manual" ? !ingredients.length : !photoUrl)
            }
          >
            {loading ? "Generating…" : "Generate recipe"}
          </Button>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </div>
      </div>

      {ai ? (
        <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
          <div className="flex flex-col gap-2">
            <TextField
              label="Recipe name"
              value={ai.recipe_name}
              onChange={(e) => setAi({ ...ai, recipe_name: e.target.value })}
            />

            <label className="flex w-full flex-col gap-2 text-sm font-medium text-zinc-700">
              <span>Why this dish</span>
              <textarea
                className="min-h-20 w-full rounded-2xl bg-white px-4 py-3 text-base text-zinc-900 ring-1 ring-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                value={ai.why_this_dish}
                onChange={(e) => setAi({ ...ai, why_this_dish: e.target.value })}
              />
            </label>

            <div className="mt-2 text-xs text-zinc-500">AI estimate · macros are per serving</div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <TextField
                label="Calories (kcal)"
                type="number"
                inputMode="numeric"
                value={String(ai.calories)}
                onChange={(e) => updateNumber("calories", e.target.value)}
              />
              <TextField
                label="Protein (g)"
                type="number"
                inputMode="decimal"
                value={String(ai.protein)}
                onChange={(e) => updateNumber("protein", e.target.value)}
              />
              <TextField
                label="Carbs (g)"
                type="number"
                inputMode="decimal"
                value={String(ai.carbs)}
                onChange={(e) => updateNumber("carbs", e.target.value)}
              />
              <TextField
                label="Fat (g)"
                type="number"
                inputMode="decimal"
                value={String(ai.fat)}
                onChange={(e) => updateNumber("fat", e.target.value)}
              />
            </div>

            <div className="mt-4 grid gap-3">
              <div className="text-sm font-medium text-zinc-700">Steps</div>
              {ai.steps.map((s, idx) => (
                <label key={idx} className="flex w-full flex-col gap-2 text-sm font-medium text-zinc-700">
                  <span>Step {idx + 1}</span>
                  <textarea
                    className="min-h-16 w-full rounded-2xl bg-white px-4 py-3 text-base text-zinc-900 ring-1 ring-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    value={s}
                    onChange={(e) => updateSteps(idx, e.target.value)}
                  />
                </label>
              ))}
            </div>

            <div className="mt-4">
              <Button type="button" onClick={onSave} disabled={isSaving}>
                {isSaving ? "Saving…" : "Save recipe"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
