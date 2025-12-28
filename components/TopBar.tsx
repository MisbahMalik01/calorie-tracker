import Link from "next/link";

type Props = {
  backHref?: string;
  title: string;
};

export function TopBar({ backHref, title }: Props) {
  return (
    <div className="flex items-center gap-3">
      {backHref ? (
        <Link
          href={backHref}
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white ring-1 ring-zinc-200"
        >
          ←
        </Link>
      ) : null}
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{title}</h1>
    </div>
  );
}
