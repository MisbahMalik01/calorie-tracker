"use client";

import { useState } from "react";
import { saveSex } from "@/lib/onboarding/actions";
import { Button } from "@/components/Button";
import { OptionCard } from "@/components/OptionCard";
import { TopBar } from "@/components/TopBar";

export default function OnboardingSexPage() {
  const [sex, setSex] = useState<"male" | "female" | "">("");

  return (
    <div className="min-h-screen bg-zinc-50 px-5 py-10">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <TopBar title="Sex" />

        <form action={saveSex} className="flex flex-col gap-3">
          <input type="hidden" name="sex" value={sex} />

          <button type="button" onClick={() => setSex("male")}>
            <OptionCard title="Male" selected={sex === "male"} />
          </button>
          <button type="button" onClick={() => setSex("female")}>
            <OptionCard title="Female" selected={sex === "female"} />
          </button>

          <div className="pt-2">
            <Button type="submit" disabled={!sex}>
              Continue
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
