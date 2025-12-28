"use client";

import { useMemo, useState } from "react";
import { saveHeight } from "@/lib/onboarding/actions";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { TopBar } from "@/components/TopBar";

function cmFromFeetInches(ft: number, inch: number) {
  return Math.round((ft * 12 + inch) * 2.54);
}

export default function OnboardingHeightPage() {
  const [unit, setUnit] = useState<"cm" | "ft">("cm");
  const [cm, setCm] = useState("");
  const [ft, setFt] = useState("");
  const [inch, setInch] = useState("");

  const heightCm = useMemo(() => {
    if (unit === "cm") return Number(cm || 0);
    return cmFromFeetInches(Number(ft || 0), Number(inch || 0));
  }, [unit, cm, ft, inch]);

  const valid = heightCm >= 90 && heightCm <= 230;

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <TopBar title="Height" backHref="/onboarding/age" />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setUnit("cm")}
            className={`h-12 rounded-2xl text-base font-medium ring-1 ${
              unit === "cm"
                ? "bg-zinc-900 text-white ring-zinc-900"
                : "bg-white text-zinc-900 ring-zinc-200"
            }`}
          >
            cm
          </button>
          <button
            type="button"
            onClick={() => setUnit("ft")}
            className={`h-12 rounded-2xl text-base font-medium ring-1 ${
              unit === "ft"
                ? "bg-zinc-900 text-white ring-zinc-900"
                : "bg-white text-zinc-900 ring-zinc-200"
            }`}
          >
            ft/in
          </button>
        </div>

        <form action={saveHeight} className="flex flex-col gap-4">
          <input type="hidden" name="height_cm" value={valid ? String(heightCm) : ""} />

          {unit === "cm" ? (
            <TextField
              label="Height (cm)"
              type="number"
              inputMode="numeric"
              min={90}
              max={230}
              value={cm}
              onChange={(e) => setCm(e.target.value)}
              placeholder="170"
              required
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Feet"
                type="number"
                inputMode="numeric"
                min={3}
                max={7}
                value={ft}
                onChange={(e) => setFt(e.target.value)}
                placeholder="5"
                required
              />
              <TextField
                label="Inches"
                type="number"
                inputMode="numeric"
                min={0}
                max={11}
                value={inch}
                onChange={(e) => setInch(e.target.value)}
                placeholder="7"
                required
              />
            </div>
          )}

          {!valid && (cm || ft || inch) ? (
            <p className="text-sm text-zinc-600">Enter a valid height.</p>
          ) : null}

          <Button type="submit" disabled={!valid}>
            Continue
          </Button>
        </form>
      </div>
    </div>
  );
}
