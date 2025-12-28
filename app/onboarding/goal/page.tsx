"use client";

import { useState } from "react";
import { saveGoal } from "@/lib/onboarding/actions";
import { Button } from "@/components/Button";
import { OptionCard } from "@/components/OptionCard";
import { TopBar } from "@/components/TopBar";

type Goal = "lose_fat" | "maintain" | "gain_muscle";

export default function OnboardingGoalPage() {
  const [goal, setGoal] = useState<Goal | "">("");

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <TopBar title="Goal" backHref="/onboarding/activity" />

        <form action={saveGoal} className="flex flex-col gap-3">
          <input type="hidden" name="goal" value={goal} />

          <button type="button" onClick={() => setGoal("lose_fat")}>
            <OptionCard
              title="Lose fat"
              subtitle="Cut calories for steady fat loss"
              selected={goal === "lose_fat"}
            />
          </button>
          <button type="button" onClick={() => setGoal("maintain")}>
            <OptionCard
              title="Maintain"
              subtitle="Stay around your current weight"
              selected={goal === "maintain"}
            />
          </button>
          <button type="button" onClick={() => setGoal("gain_muscle")}>
            <OptionCard
              title="Gain muscle"
              subtitle="Small surplus + higher protein"
              selected={goal === "gain_muscle"}
            />
          </button>

          <div className="pt-2">
            <Button type="submit" disabled={!goal}>
              Continue
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
