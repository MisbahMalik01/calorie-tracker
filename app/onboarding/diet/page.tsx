"use client";

import { useState } from "react";
import { saveDietaryPreference } from "@/lib/onboarding/actions";
import { Button } from "@/components/Button";
import { OptionCard } from "@/components/OptionCard";
import { TopBar } from "@/components/TopBar";

type Diet = "none" | "vegetarian" | "halal" | "keto" | "high_protein";

export default function OnboardingDietPage() {
  const [diet, setDiet] = useState<Diet>("none");

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <TopBar title="Diet" backHref="/onboarding/goal" />

        <form action={saveDietaryPreference} className="flex flex-col gap-3">
          <input type="hidden" name="dietary_preference" value={diet} />

          <button type="button" onClick={() => setDiet("none")}>
            <OptionCard title="None" selected={diet === "none"} />
          </button>
          <button type="button" onClick={() => setDiet("vegetarian")}>
            <OptionCard title="Vegetarian" selected={diet === "vegetarian"} />
          </button>
          <button type="button" onClick={() => setDiet("halal")}>
            <OptionCard title="Halal" selected={diet === "halal"} />
          </button>
          <button type="button" onClick={() => setDiet("keto")}>
            <OptionCard title="Keto" selected={diet === "keto"} />
          </button>
          <button type="button" onClick={() => setDiet("high_protein")}>
            <OptionCard title="High-protein" selected={diet === "high_protein"} />
          </button>

          <div className="pt-2">
            <Button type="submit">Finish</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
