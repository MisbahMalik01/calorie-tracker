type Props = {
  title: string;
  subtitle?: string;
  selected?: boolean;
};

export function OptionCard({ title, subtitle, selected }: Props) {
  return (
    <div
      className={`flex w-full flex-col gap-1 rounded-2xl bg-white px-4 py-3 ring-1 ${
        selected ? "ring-zinc-900" : "ring-zinc-200"
      }`}
    >
      <div className="text-base font-medium text-zinc-900">{title}</div>
      {subtitle ? <div className="text-sm text-zinc-500">{subtitle}</div> : null}
    </div>
  );
}
