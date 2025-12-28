"use client";

import { useMemo, useState } from "react";
import { saveWeight } from "@/lib/onboarding/actions";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { TopBar } from "@/components/TopBar";

function kgFromLb(lb: number) {
  return Math.round(lb * 0.453592 * 10) / 10;
}

export default function OnboardingWeightPage() {
  const [unit, setUnit] = useState<"kg" | "lb">("kg");
  const [kg, setKg] = useState("");
  const [lb, setLb] = useState("");

  const weightKg = useMemo(() => {
    if (unit === "kg") return Number(kg || 0);
    return kgFromLb(Number(lb || 0));
  }, [unit, kg, lb]);

  const valid = weightKg >= 30 && weightKg <= 300;

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <TopBar title="Weight" backHref="/onboarding/height" />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setUnit("kg")}
            className={`h-12 rounded-2xl text-base font-medium ring-1 ${
              unit === "kg"
                ? "bg-zinc-900 text-white ring-zinc-900"
                : "bg-white text-zinc-900 ring-zinc-200"
            }`}
          >
            kg
          </button>
          <button
            type="button"
            onClick={() => setUnit("lb")}
            className={`h-12 rounded-2xl text-base font-medium ring-1 ${
              unit === "lb"
                ? "bg-zinc-900 text-white ring-zinc-900"
                : "bg-white text-zinc-900 ring-zinc-200"
            }`}
          >
            lb
          </button>
        </div>

        <form action={saveWeight} className="flex flex-col gap-4">
          <input type="hidden" name="weight_kg" value={valid ? String(weightKg) : ""} />

          {unit === "kg" ? (
            <TextField
              label="Weight (kg)"
              type="number"
              inputMode="decimal"
              min={30}
              max={300}
              value={kg}
              onChange={(e) => setKg(e.target.value)}
              placeholder="70"
              required
            />
          ) : (
            <TextField
              label="Weight (lb)"
              type="number"
              inputMode="decimal"
              min={66}
              max={660}
              value={lb}
              onChange={(e) => setLb(e.target.value)}
              placeholder="154"
              required
            />
          )}

          {!valid && (kg || lb) ? (
            <p className="text-sm text-zinc-600">Enter a valid weight.</p>
          ) : null}

          <Button type="submit" disabled={!valid}>
            Continue
          </Button>
        </form>
      </div>
    </div>
  );
}
