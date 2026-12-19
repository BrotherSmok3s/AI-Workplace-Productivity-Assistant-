import { cn } from "@/lib/utils";

/** The app's mark: a short priority list with one item done. Colours follow the text colour. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-current" />
      <g className="fill-(--mark-ink,var(--background))">
        <rect x="8" y="9" width="16" height="3" rx="1.5" />
        <rect x="8" y="14.5" width="11" height="3" rx="1.5" opacity=".7" />
        <rect x="8" y="20" width="6" height="3" rx="1.5" opacity=".45" />
        <circle cx="22" cy="21.5" r="2.5" />
      </g>
    </svg>
  );
}
