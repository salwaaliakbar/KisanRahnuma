import type { ComponentType, ReactNode, SVGProps } from "react";

import { AlertIcon, CheckIcon } from "../icons";

/* Shared building blocks for the admin pages. They reuse the public website's visual language
   (soil canvas, Fraunces headings with a wheat eyebrow, white rounded cards, pill buttons) so the
   operator area reads as part of the same product. */

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export function AdminPageHeader({
  eyebrow,
  title,
  intro,
  actions,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-wheat-700">{eyebrow}</p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-brand-950">{title}</h1>
        {intro && <p className="mt-2 leading-relaxed text-ink-2">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  icon: IconCmp,
  action,
  children,
  className = "",
  bodyClassName = "p-5",
}: {
  title?: ReactNode;
  icon?: Icon;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`rounded-2xl border border-line bg-white shadow-sm shadow-brand-950/[0.03] ${className}`}>
      {title && (
        <header className="flex items-center gap-3 border-b border-line px-5 py-3.5">
          {IconCmp && (
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
              <IconCmp width={17} height={17} />
            </span>
          )}
          <h2 className="font-semibold text-brand-950">{title}</h2>
          {action && <div className="ml-auto">{action}</div>}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export function StatTile({
  label,
  value,
  hint,
  icon: IconCmp,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: Icon;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm shadow-brand-950/[0.03]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-2">{label}</p>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-wheat-100 text-wheat-700">
          <IconCmp width={18} height={18} />
        </span>
      </div>
      <p className="font-display mt-2 text-4xl font-semibold tabular-nums text-brand-700">{value}</p>
      {hint && <div className="mt-1 text-xs text-ink-3">{hint}</div>}
    </div>
  );
}

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50";

export const btnPrimary = `${BTN_BASE} bg-brand-600 px-5 py-2.5 text-white shadow-sm hover:bg-brand-700 active:scale-[0.98]`;
export const btnSecondary = `${BTN_BASE} border border-line bg-white px-4 py-2 text-ink-2 hover:border-brand-200 hover:text-brand-700`;

export const inputCls =
  "rounded-xl border border-line bg-soil px-3 py-2 text-sm text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100";

/** Pill tab row used for the date window and the content-file picker. */
export function PillTabs<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-full border border-line bg-white p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              active ? "bg-brand-600 text-white shadow-sm" : "text-ink-2 hover:bg-brand-50 hover:text-brand-700"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function ErrorNotice({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-negative/30 bg-negative/5 px-4 py-3 text-sm text-negative">
      <AlertIcon width={18} height={18} className="mt-px shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function SavedNote({ at }: { at: Date | null }) {
  if (!at) return null;
  return (
    <span role="status" className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700">
      <CheckIcon width={16} height={16} /> Saved {at.toLocaleTimeString()}
    </span>
  );
}

/** Placeholder blocks shown while a page's data loads. */
export function LoadingBlocks({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-white/70" />
      ))}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "good" | "bad" | "neutral" | "wheat"; children: ReactNode }) {
  const tones = {
    good: "bg-brand-50 text-brand-700 ring-brand-200",
    bad: "bg-negative/10 text-negative ring-negative/25",
    neutral: "bg-canvas text-ink-2 ring-line",
    wheat: "bg-wheat-100 text-wheat-700 ring-wheat-300/60",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** A round spinning loader. */
export function Spinner({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="status"
      aria-label="Loading"
      className={`animate-spin text-brand-600 ${className}`}
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.18" strokeWidth="3" />
      <path d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** First load of a page: a centred spinner with a short message. */
export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-line bg-white/70 px-6 py-16" aria-busy="true">
      <div className="flex flex-col items-center gap-3">
        <Spinner size={32} />
        <p className="text-sm font-medium text-ink-2">{label}</p>
      </div>
    </div>
  );
}

/** Background refresh while older data stays on screen. */
export function UpdatingNote() {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-3">
      <Spinner size={14} /> Updating…
    </span>
  );
}
