"use client";

import { useState } from "react";
import { saveActivity } from "@/lib/onboarding/actions";
import { Button } from "@/components/Button";
import { OptionCard } from "@/components/OptionCard";
import { TopBar } from "@/components/TopBar";

type Activity = "sedentary" | "light" | "moderate" | "active";

export default function OnboardingActivityPage() {
  const [activity, setActivity] = useState<Activity | "">("");

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <TopBar title="Activity" backHref="/onboarding/weight" />

        <form action={saveActivity} className="flex flex-col gap-3">
          <input type="hidden" name="activity_level" value={activity} />

          <button type="button" onClick={() => setActivity("sedentary")}>
            <OptionCard
              title="Sedentary"
              subtitle="Little to no exercise"
              selected={activity === "sedentary"}
            />
          </button>
          <button type="button" onClick={() => setActivity("light")}>
            <OptionCard
              title="Light"
              subtitle="1–3 days/week"
              selected={activity === "light"}
            />
          </button>
          <button type="button" onClick={() => setActivity("moderate")}>
            <OptionCard
              title="Moderate"
              subtitle="3–5 days/week"
              selected={activity === "moderate"}
            />
          </button>
          <button type="button" onClick={() => setActivity("active")}>
            <OptionCard
              title="Active"
              subtitle="Hard exercise most days"
              selected={activity === "active"}
            />
          </button>

          <div className="pt-2">
            <Button type="submit" disabled={!activity}>
              Continue
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
