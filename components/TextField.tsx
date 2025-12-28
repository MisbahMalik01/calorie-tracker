import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function TextField({ label, className = "", ...props }: Props) {
  return (
    <label className="flex w-full flex-col gap-2 text-sm font-medium text-zinc-700">
      <span>{label}</span>
      <input
        className={`h-12 w-full rounded-2xl bg-white px-4 text-base text-zinc-900 ring-1 ring-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 ${className}`}
        {...props}
      />
    </label>
  );
}
