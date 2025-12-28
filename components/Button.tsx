import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function Button({ variant = "primary", className = "", ...props }: Props) {
  const base =
    "h-12 w-full rounded-2xl px-4 text-base font-medium transition-colors disabled:opacity-50";

  const styles =
    variant === "primary"
      ? "bg-zinc-900 text-white hover:bg-zinc-800"
      : "bg-white text-zinc-900 ring-1 ring-zinc-200 hover:bg-zinc-50";

  return <button className={`${base} ${styles} ${className}`} {...props} />;
}
