"use client";

import { useMemo, useState, useTransition } from "react";
import { SelectPill } from "@/components/SelectPill";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { compressImageToJpeg } from "@/lib/images/compress";
import { uploadMealImage } from "@/lib/storage/upload";
import type { MealAiResult, MealSlot } from "@/lib/meals/types";
import { saveMeal } from "@/lib/meals/actions";

type Props = {
  userId: string;
};

function defaultTimeForSlot(slot: MealSlot) {
  switch (slot) {
    case "breakfast":
      return "08:00";
    case "lunch":
      return "13:00";
    case "dinner":
      return "19:00";
    case "snack":
      return "16:00";
  }
}

function todayLocalDate() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function isoFromLocalDateTime(localDate: string, localTime: string) {
  const [y, m, d] = localDate.split("-").map(Number);
  const [hh, min] = localTime.split(":").map(Number);
  const dt = new Date(y, m - 1, d, hh, min, 0);
  return dt.toISOString();
}

export function MealScanFlow({ userId }: Props) {
  const [slot, setSlot] = useState<MealSlot>("breakfast");
  const [date, setDate] = useState(() => todayLocalDate());
  const [time, setTime] = useState(() => defaultTimeForSlot("breakfast"));

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [ai, setAi] = useState<MealAiResult | null>(null);

  const [isSaving, startSaving] = useTransition();

  const consumedAtIso = useMemo(() => isoFromLocalDateTime(date, time), [date, time]);

  async function onPickFile(f: File) {
    setError(null);
    setAi(null);
    setImageUrl(null);

    setUploading(true);
    try {
      const compressed = await compressImageToJpeg(f, { maxWidth: 1280, quality: 0.82 });
      const uploaded = await uploadMealImage({ file: compressed, userId });
      setFile(compressed);
      setImageUrl(uploaded.publicUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function analyze() {
    if (!imageUrl) return;
    setError(null);
    setAnalyzing(true);

    try {
      const res = await fetch("/api/ai/meal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `AI request failed (${res.status})`);
      }

      const data = (await res.json()) as MealAiResult;
      setAi(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI failed");
    } finally {
      setAnalyzing(false);
    }
  }

  function updateNumber(key: "calories" | "protein" | "carbs" | "fat", value: string) {
    if (!ai) return;
    const num = Number(value);
    setAi({ ...ai, [key]: Number.isFinite(num) ? num : 0 });
  }

  async function onSave() {
    if (!ai || !imageUrl) return;

    startSaving(async () => {
      await saveMeal({
        imageUrl,
        calories: ai.calories,
        protein: ai.protein,
        carbs: ai.carbs,
        fat: ai.fat,
        confidence: ai.confidence,
        consumedAtIso,
        mealSlot: slot,
      });
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3">
        <div className="text-sm font-medium text-zinc-700">Meal</div>
        <div className="flex flex-wrap gap-2">
          <SelectPill
            selected={slot === "breakfast"}
            onClick={() => {
              setSlot("breakfast");
              setTime(defaultTimeForSlot("breakfast"));
            }}
          >
            Breakfast
          </SelectPill>
          <SelectPill
            selected={slot === "lunch"}
            onClick={() => {
              setSlot("lunch");
              setTime(defaultTimeForSlot("lunch"));
            }}
          >
            Lunch
          </SelectPill>
          <SelectPill
            selected={slot === "dinner"}
            onClick={() => {
              setSlot("dinner");
              setTime(defaultTimeForSlot("dinner"));
            }}
          >
            Dinner
          </SelectPill>
          <SelectPill
            selected={slot === "snack"}
            onClick={() => {
              setSlot("snack");
              setTime(defaultTimeForSlot("snack"));
            }}
          >
            Snack
          </SelectPill>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <TextField
          label="Time"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </div>

      <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
        <div className="flex flex-col gap-3">
          <div className="text-sm font-medium text-zinc-700">Photo</div>

          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onPickFile(f);
            }}
          />

          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Meal"
              className="mt-2 w-full rounded-2xl object-cover ring-1 ring-zinc-200"
            />
          ) : null}

          <Button
            type="button"
            disabled={!imageUrl || uploading || analyzing}
            onClick={analyze}
          >
            {uploading ? "Uploading…" : analyzing ? "Analyzing…" : "Analyze photo"}
          </Button>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </div>
      </div>

      {ai ? (
        <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-base font-medium text-zinc-900">{ai.meal_name || "Meal"}</div>
              <div className="mt-1 text-xs text-zinc-500">AI estimate · confidence: {ai.confidence}</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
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

          <div className="mt-4">
            <Button type="button" onClick={onSave} disabled={isSaving}>
              {isSaving ? "Saving…" : "Save to today"}
            </Button>
          </div>
        </div>
      ) : null}

      {file ? (
        <p className="text-xs text-zinc-500">
          Uploaded image is compressed before analysis.
        </p>
      ) : null}
    </div>
  );
}
