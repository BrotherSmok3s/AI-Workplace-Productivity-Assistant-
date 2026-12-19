import { AlertTriangle, Check, Copy, RefreshCw, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Page frame shared by the dashboard and every tool. */
export function PageShell({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="mb-6 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 lg:mb-8">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
        </div>
      </header>
      {children}
    </div>
  );
}

/** Form on the left, result on the right; stacked on phones and tablets. */
export function ToolColumns({ children }: { children: ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {children}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={cn("rounded-xl border bg-card shadow-card", className)}>{children}</section>
  );
}

export function FieldError({ id, message }: { id: string; message: string | null }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-sm font-medium text-foreground"
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

export function CopyButton({ getText, label = "Copy" }: { getText: () => string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      setCopied(true);
      toast.success("Copied to clipboard");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.");
    }
  };
  return (
    <Button type="button" variant="outline" size="sm" onClick={copy}>
      {copied ? <Check /> : <Copy />}
      {copied ? "Copied" : label}
    </Button>
  );
}

/** The result card of a tool, with its loading, error and empty states. */
export function ResultPanel({
  title,
  isPending,
  error,
  hasResult,
  getCopyText,
  onRegenerate,
  loadingLabel,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyText,
  children,
}: {
  title: string;
  isPending: boolean;
  error: string | null;
  hasResult: boolean;
  getCopyText: () => string;
  onRegenerate: () => void;
  loadingLabel: string;
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptyText: string;
  children: ReactNode;
}) {
  return (
    <Panel className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {hasResult && !isPending ? (
          <div className="flex items-center gap-2">
            <CopyButton getText={getCopyText} />
            <Button type="button" variant="outline" size="sm" onClick={onRegenerate}>
              <RefreshCw />
              Regenerate
            </Button>
          </div>
        ) : null}
      </div>

      <div className="p-5" aria-live="polite" aria-busy={isPending}>
        {isPending ? (
          <div role="status" className="space-y-4">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="size-4 animate-spin" />
              {loadingLabel}
            </p>
            <Skeleton className="h-5 w-2/5" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/5" />
            </div>
          </div>
        ) : error ? (
          <div role="alert" className="rounded-lg border border-foreground/30 bg-muted p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <AlertTriangle className="size-4 shrink-0" />
              Couldn't generate a result
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            <Button type="button" size="sm" className="mt-3" onClick={onRegenerate}>
              <RefreshCw />
              Try again
            </Button>
          </div>
        ) : hasResult ? (
          <>
            {children}
            <p className="mt-5 border-t pt-3 text-xs text-muted-foreground">
              Click any text to edit it. AI-generated — check names, dates and facts before you use
              it.
            </p>
          </>
        ) : (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full border border-dashed text-muted-foreground">
              <EmptyIcon className="size-5" />
            </div>
            <p className="mt-4 text-sm font-medium">{emptyTitle}</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">{emptyText}</p>
          </div>
        )}
      </div>
    </Panel>
  );
}

/** Text that reads like plain content and becomes a field when clicked. */
export function EditableText({
  value,
  onChange,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  className?: string;
}) {
  return (
    <textarea
      aria-label={label}
      value={value}
      rows={1}
      onChange={(event) => onChange(event.target.value)}
      className={cn(
        "-mx-2 block field-sizing-content w-[calc(100%+1rem)] resize-none rounded-md border border-transparent bg-transparent px-2 py-1 text-sm leading-relaxed outline-hidden transition-colors hover:border-border focus:border-ring focus:bg-background",
        className,
      )}
    />
  );
}

export function SectionTitle({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
      {children}
      {count !== undefined ? (
        <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] text-foreground">
          {count}
        </span>
      ) : null}
    </h3>
  );
}

/** A bulleted list whose items can each be edited. */
export function EditableList({
  items,
  onChange,
  label,
  emptyText,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  label: string;
  emptyText: string;
}) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  return (
    <ul className="space-y-0.5">
      {items.map((item, index) => (
        <li key={index} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
          <span className="mt-[0.8rem] size-1.5 rounded-full bg-foreground/60" />
          <EditableText
            label={`${label} ${index + 1}`}
            value={item}
            onChange={(value) => onChange(replaceAt(items, index, value))}
          />
        </li>
      ))}
    </ul>
  );
}

export function replaceAt<T>(items: T[], index: number, value: T): T[] {
  return items.map((item, i) => (i === index ? value : item));
}
