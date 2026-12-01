"use client";

import { useId, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { formatHour } from "@/lib/format";

/** 단일 선택 버튼 묶음 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1 rounded-2xl border border-line bg-surface-2 p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "min-h-11 flex-1 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition",
              active ? "bg-surface text-primary shadow-card" : "text-muted hover:text-fg",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** 0~23시 선택 슬라이더 */
export function HourSlider({
  hour,
  onChange,
  badge,
  label = "분석 시각",
}: {
  hour: number;
  onChange: (hour: number) => void;
  badge?: ReactNode;
  label?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-sm font-medium text-muted">{label}</span>
        <span className="text-2xl font-extrabold tracking-tight tabular-nums">{formatHour(hour)}</span>
        {badge}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={23}
        step={1}
        value={hour}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full accent-[var(--viz-primary)]"
      />
      <div aria-hidden="true" className="flex justify-between text-[11px] text-muted">
        <span>0시</span>
        <span>6시</span>
        <span>12시</span>
        <span>18시</span>
        <span>23시</span>
      </div>
    </div>
  );
}

export interface HourBar {
  /** 0~1 */
  ratio: number;
  color: string;
  label: string;
  /** 예측 구간 여부 (연하게 표시) */
  forecast?: boolean;
}

/** 24시간 막대 차트. 막대를 누르면 해당 시각으로 이동한다. */
export function HourBars({ bars, hour, onSelect, caption }: { bars: HourBar[]; hour: number; onSelect: (hour: number) => void; caption: string }) {
  return (
    <figure className="m-0">
      <figcaption className="mb-2 text-xs text-muted">{caption}</figcaption>
      <div className="flex h-36 items-end gap-[3px] rounded-xl bg-surface-2 p-2">
        {bars.map((b, h) => (
          <button
            key={h}
            type="button"
            aria-label={`${h}시, ${b.label}`}
            aria-pressed={h === hour}
            title={`${h}시 · ${b.label}`}
            onClick={() => onSelect(h)}
            className={cn(
              "min-w-0 flex-1 rounded-t-[4px] transition-[height,opacity] duration-300",
              h === hour ? "ring-2 ring-fg ring-offset-1 ring-offset-[var(--surface-2)]" : "hover:opacity-100",
              b.forecast && h !== hour ? "opacity-60" : "opacity-100",
            )}
            style={{ height: `${Math.max(4, Math.round(b.ratio * 100))}%`, background: b.color }}
          />
        ))}
      </div>
      <div aria-hidden="true" className="flex justify-between px-2 pt-1 text-[11px] text-muted">
        <span>0</span>
        <span>6</span>
        <span>12</span>
        <span>18</span>
        <span>23시</span>
      </div>
    </figure>
  );
}

/** 가로 진행 막대 */
export function Meter({ ratio, color, label }: { ratio: number; color: string; label: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2.5 overflow-hidden rounded-full bg-surface-2">
      <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
