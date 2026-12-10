import { X } from "lucide-react";

/**
 * Removable chip, e.g. branch addresses in organization setup (Figma 1500:7002).
 * Figma uses white on #4a9dff (2.8:1); accent-700 keeps the look and meets AA.
 */
export function Tag({ label, onRemove }: { label: string; onRemove?: () => void }) {
  return (
    <span
      title={label}
      className="bg-accent-700 text-ink-inverse inline-flex h-7 max-w-full items-center gap-1 rounded-sm pr-1 pl-2.5 text-xs font-medium"
    >
      <span className="max-w-72 truncate">{label}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="grid size-5 shrink-0 place-items-center rounded-sm hover:bg-white/20"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </span>
  );
}
