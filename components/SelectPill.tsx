type Props = {
  selected: boolean;
  children: string;
  onClick: () => void;
};

export function SelectPill({ selected, children, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-10 rounded-2xl px-4 text-sm font-medium ring-1 ${
        selected ? "bg-zinc-900 text-white ring-zinc-900" : "bg-white text-zinc-900 ring-zinc-200"
      }`}
    >
      {children}
    </button>
  );
}
