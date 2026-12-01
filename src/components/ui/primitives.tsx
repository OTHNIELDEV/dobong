import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type Tone = "neutral" | "primary" | "ok" | "warn" | "danger" | "traffic" | "parking" | "missing";

const TONE_TEXT: Record<Tone, string> = {
  neutral: "text-fg",
  primary: "text-primary",
  ok: "text-ok",
  warn: "text-warn",
  danger: "text-danger",
  traffic: "text-traffic",
  parking: "text-parking",
  missing: "text-missing",
};

const TONE_SOFT: Record<Tone, string> = {
  neutral: "bg-surface-2",
  primary: "bg-primary-soft",
  ok: "bg-ok-soft",
  warn: "bg-warn-soft",
  danger: "bg-danger-soft",
  traffic: "bg-traffic-soft",
  parking: "bg-parking-soft",
  missing: "bg-missing-soft",
};

/** 지표 카드 모서리의 빛 번짐 색 */
const TONE_GLOW: Record<Tone, string> = {
  neutral: "bg-viz-primary",
  primary: "bg-viz-primary",
  ok: "bg-viz-ok",
  warn: "bg-viz-warn",
  danger: "bg-viz-danger",
  traffic: "bg-viz-primary",
  parking: "bg-viz-warn",
  missing: "bg-viz-missing",
};

export const toneText = (tone: Tone) => TONE_TEXT[tone];
export const toneSoft = (tone: Tone) => TONE_SOFT[tone];

export function Card({
  title,
  hint,
  action,
  children,
  className,
  as: Tag = "section",
}: {
  title?: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag className={cn("card flex min-w-0 flex-col gap-4 p-4 sm:p-5", className)} aria-label={title}>
      {(title || action) && (
        <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
          <div className="min-w-0 flex-1">
            {title && <h2 className="text-base font-bold tracking-tight">{title}</h2>}
            {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </Tag>
  );
}

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold", TONE_SOFT[tone], TONE_TEXT[tone], className)}>
      {children}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  unit,
  note,
  tone = "primary",
  icon: Icon,
}: {
  label: string;
  value: string;
  unit?: string;
  note?: string;
  tone?: Tone;
  icon: LucideIcon;
}) {
  return (
    <div className="card overflow-hidden p-3.5 transition duration-200 hover:-translate-y-0.5 hover:shadow-pop sm:p-5">
      <span aria-hidden="true" className={cn("pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-25 blur-2xl", TONE_GLOW[tone])} />
      <div className="relative flex flex-col items-start gap-2 sm:flex-row sm:gap-3">
        <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", TONE_SOFT[tone], TONE_TEXT[tone])}>
          <Icon size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-medium text-muted">{label}</div>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span className={cn("text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl", TONE_TEXT[tone])}>{value}</span>
            {unit && <span className="text-sm font-medium text-muted">{unit}</span>}
          </div>
          {note && <div className="mt-1 text-xs text-muted">{note}</div>}
        </div>
      </div>
    </div>
  );
}

/** 작은 수치 칸 (상세 패널용) */
export function Stat({ label, value, unit, tone = "neutral" }: { label: string; value: string; unit?: string; tone?: Tone }) {
  return (
    <div className="rounded-xl bg-surface-2 p-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className={cn("text-xl font-extrabold tabular-nums", TONE_TEXT[tone])}>{value}</span>
        {unit && <span className="text-xs text-muted">{unit}</span>}
      </div>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-line-strong bg-surface-2/60 p-6 text-center text-sm text-muted">{children}</div>;
}
