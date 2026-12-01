import { HeartHandshake } from "lucide-react";
import Link from "next/link";

import { DATA_SOURCING, DEVICE_NEED_LABEL, SYSTEM_PUBLIC_VALUES, type DeviceNeed, type SystemKey } from "@/data/public-value";

import { Badge, type Tone } from "./primitives";

export const NEED_TONE: Record<DeviceNeed, Tone> = { none: "ok", partial: "warn", required: "danger" };

/**
 * 각 시스템 화면 하단에 두는 공공성 띠.
 * `href` 는 "공공성" 단추가 가는 곳. 구민 화면처럼 관제 화면으로 보내면 안 되는 곳에서는 바꿔 준다.
 */
export function PublicValueBand({ system, href = "/public-value" }: { system: SystemKey; href?: string }) {
  const info = SYSTEM_PUBLIC_VALUES[system];
  return (
    <section aria-label={`${info.name}의 공공성`} className="card flex flex-col gap-3 border-ok/30 bg-ok-soft p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <Link href={href} className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-full bg-surface px-3.5 py-2 text-sm font-extrabold text-ok shadow-card hover:underline sm:self-center">
        <HeartHandshake size={17} aria-hidden="true" />
        공공성
      </Link>
      <ul className="grid flex-1 grid-cols-1 gap-x-5 gap-y-1.5 text-sm font-semibold md:grid-cols-3">
        {info.highlights.map((h) => (
          <li key={h} className="flex items-start gap-2">
            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-viz-ok" />
            {h}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 이 시스템이 데이터를 어떻게 얻는지 — 추가 장비가 필요한지 함께 보여 준다 */
export function DataSourcingList({ system }: { system: Exclude<SystemKey, "platform"> }) {
  const rows = DATA_SOURCING.filter((r) => r.system === system);
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((r) => (
        <li key={r.feature} className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-xl bg-surface-2 p-3.5">
          <div className="min-w-0 flex-1 basis-56">
            <div className="text-sm font-bold">{r.feature}</div>
            <div className="text-sm text-muted">
              {r.source} · {r.note}
            </div>
          </div>
          <Badge tone={NEED_TONE[r.need]}>{DEVICE_NEED_LABEL[r.need]}</Badge>
        </li>
      ))}
    </ul>
  );
}
