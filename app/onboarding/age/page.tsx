"use client";

import { useState } from "react";
import { saveAge } from "@/lib/onboarding/actions";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { TopBar } from "@/components/TopBar";

export default function OnboardingAgePage() {
  const [age, setAge] = useState("");

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <TopBar title="Age" backHref="/onboarding/sex" />

        <form action={saveAge} className="flex flex-col gap-4">
          <TextField
            label="Your age"
            name="age"
            type="number"
            inputMode="numeric"
            min={10}
            max={120}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />

          <Button type="submit" disabled={!age}>
            Continue
          </Button>
        </form>
      </div>
    </div>
  );
}
