"use client";

import type { KeyboardEvent } from "react";

import { cn } from "@/lib/cn";

import {
  CCTV_POINTS,
  DISTRICT_OUTLINE,
  MAP_VIEWBOX,
  PARK_AREA,
  PARKING_PINS,
  PLACE_LABELS,
  RIVER_PATH,
  ROAD_LABELS,
  SEGMENT_PATHS,
} from "./geometry";

export interface MapSegment {
  id: string;
  /** 0 원활 · 1 서행 · 2 정체 */
  level: 0 | 1 | 2;
  /** 스크린리더·툴팁용 설명 */
  label: string;
}

export interface MapParkingPin {
  id: string;
  name: string;
  /** 0~1 */
  occupancy: number;
}

export interface MapMarker {
  id: string;
  x: number;
  y: number;
  /** 원 안에 표시할 글자 (순번 또는 ?) */
  text: string;
  title: string;
  kind: "confirmed" | "pending";
}

export interface MapZone {
  x: number;
  y: number;
  label: string;
}

const LEVEL_COLOR = ["var(--viz-ok)", "var(--viz-warn)", "var(--viz-danger)"] as const;
// 색만으로 구분하지 않도록 혼잡할수록 선을 굵게 그린다.
const LEVEL_WIDTH = [5, 6.5, 8] as const;

const pinColor = (o: number) => (o >= 0.95 ? "var(--viz-danger)" : o >= 0.8 ? "var(--viz-warn)" : "var(--viz-ok)");

export function DistrictMap({
  title,
  segments,
  selectedId,
  onSelect,
  parking,
  showCctv = false,
  markers,
  zone,
  alert,
  className,
}: {
  title: string;
  segments?: MapSegment[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  parking?: MapParkingPin[];
  showCctv?: boolean;
  markers?: MapMarker[];
  zone?: MapZone | null;
  alert?: MapZone | null;
  className?: string;
}) {
  const byId = new Map(segments?.map((s) => [s.id, s]));
  const interactive = Boolean(onSelect);

  const onKey = (id: string) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect?.(id);
    }
  };

  return (
    <div className={cn("overflow-x-auto rounded-2xl border border-line", className)} style={{ background: "var(--map-land)" }}>
      <svg
        viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
        role="group"
        aria-label={title}
        className="block h-auto w-full min-w-[520px]"
        style={{ fontFamily: "inherit" }}
      >
        <defs>
          <filter id="map-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        <path d={DISTRICT_OUTLINE} fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.9" />
        <path d={PARK_AREA} fill="var(--map-park)" />
        <path d={RIVER_PATH} fill="none" stroke="var(--map-water)" strokeWidth="14" strokeLinecap="round" />

        {/* 도로 */}
        {Object.entries(SEGMENT_PATHS).map(([id, d]) => {
          const seg = byId.get(id);
          const selected = id === selectedId;
          const color = seg ? LEVEL_COLOR[seg.level] : "var(--line-strong)";
          const width = seg ? LEVEL_WIDTH[seg.level] : 5;
          return (
            <g
              key={id}
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={seg?.label}
              aria-pressed={interactive ? selected : undefined}
              onClick={interactive ? () => onSelect?.(id) : undefined}
              onKeyDown={interactive ? onKey(id) : undefined}
              className={cn(interactive && "cursor-pointer outline-none [&:focus-visible>.hit]:stroke-[var(--ring)]")}
            >
              {seg && <title>{seg.label}</title>}
              {selected && <path d={d} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round" opacity="0.55" filter="url(#map-glow)" />}
              <path d={d} fill="none" stroke="var(--map-road)" strokeWidth={width + 6} strokeLinecap="round" />
              <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" className="transition-[stroke,stroke-width] duration-300" />
              {selected && <path d={d} fill="none" stroke="var(--fg)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 7" />}
              <path className="hit" d={d} fill="none" stroke="transparent" strokeWidth="24" strokeLinecap="round" strokeOpacity="0.35" />
            </g>
          );
        })}

        {ROAD_LABELS.map((l) => (
          <text key={l.text} x={l.x} y={l.y} fontSize="12" fontWeight="600" fill="var(--muted)" stroke="var(--surface)" strokeWidth="3.5" paintOrder="stroke">
            {l.text}
          </text>
        ))}
        {PLACE_LABELS.map((l) => (
          <text key={l.text} x={l.x} y={l.y} fontSize="12.5" fontWeight="700" textAnchor={l.anchor ?? "start"} fill="var(--fg)" stroke="var(--surface)" strokeWidth="3.5" paintOrder="stroke">
            {l.text}
          </text>
        ))}

        {showCctv &&
          CCTV_POINTS.map(([x, y]) => (
            <g key={`${x}-${y}`} aria-hidden="true">
              <circle cx={x} cy={y} r="7" fill="var(--viz-primary)" opacity="0.2" />
              <circle cx={x} cy={y} r="3.2" fill="var(--viz-primary)" stroke="var(--surface)" strokeWidth="1.2" />
            </g>
          ))}

        {parking?.map((p) => {
          const pos = PARKING_PINS[p.id];
          if (!pos) return null;
          const pct = Math.round(p.occupancy * 100);
          return (
            <g key={p.id} transform={`translate(${pos.x} ${pos.y})`}>
              <title>{`${p.name} · 점유 ${pct}%`}</title>
              <rect x="-27" y="-13" width="54" height="26" rx="13" fill="var(--surface)" stroke={pinColor(p.occupancy)} strokeWidth="2" />
              <circle cx="-14" cy="0" r="8" fill={pinColor(p.occupancy)} />
              <text x="-14" y="3.6" fontSize="10" fontWeight="800" textAnchor="middle" fill="var(--on-viz)">
                P
              </text>
              <text x="8" y="4" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--fg)">
                {pct}%
              </text>
            </g>
          );
        })}

        {zone && (
          <g>
            <circle cx={zone.x} cy={zone.y} r="46" fill="var(--viz-missing)" opacity="0.16" />
            <circle cx={zone.x} cy={zone.y} r="46" fill="none" stroke="var(--viz-missing)" strokeWidth="2" strokeDasharray="6 5" />
            <text x={zone.x} y={zone.y - 54} fontSize="12" fontWeight="800" textAnchor="middle" fill="var(--missing)" stroke="var(--surface)" strokeWidth="4" paintOrder="stroke">
              {zone.label}
            </text>
          </g>
        )}

        {alert && (
          <g>
            <circle className="pulse-ring" cx={alert.x} cy={alert.y} r="12" fill="var(--viz-missing)" />
            <circle cx={alert.x} cy={alert.y} r="7" fill="var(--viz-missing)" stroke="var(--surface)" strokeWidth="2" />
            <text x={alert.x + 14} y={alert.y + 4} fontSize="12" fontWeight="800" fill="var(--missing)" stroke="var(--surface)" strokeWidth="4" paintOrder="stroke">
              {alert.label}
            </text>
          </g>
        )}

        {markers?.map((m) => (
          <g key={m.id} transform={`translate(${m.x} ${m.y})`}>
            <title>{m.title}</title>
            <circle
              r="12"
              fill={m.kind === "confirmed" ? "var(--viz-missing)" : "var(--surface)"}
              stroke={m.kind === "confirmed" ? "var(--surface)" : "var(--viz-missing)"}
              strokeWidth="2.5"
            />
            <text y="4" fontSize="12" fontWeight="800" textAnchor="middle" fill={m.kind === "confirmed" ? "var(--on-viz-missing)" : "var(--missing)"}>
              {m.text}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function CongestionLegend() {
  const items: [string, string, number][] = [
    ["원활", LEVEL_COLOR[0], 5],
    ["서행", LEVEL_COLOR[1], 6.5],
    ["정체", LEVEL_COLOR[2], 8],
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {items.map(([label, color, h]) => (
        <li key={label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block w-5 rounded-full" style={{ background: color, height: h }} />
          {label}
        </li>
      ))}
    </ul>
  );
}
