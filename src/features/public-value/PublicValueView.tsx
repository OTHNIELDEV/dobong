import { ArrowRight, ClipboardCheck, HeartPulse, PiggyBank, Share2, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { NEED_TONE } from "@/components/ui/PublicContext";
import { Badge, Card, type Tone } from "@/components/ui/primitives";
import { DATA_SOURCING, DEVICE_NEED_LABEL, PUBLIC_VALUES, SYSTEM_PUBLIC_VALUES, type SystemKey } from "@/data/public-value";

const VALUE_STYLE: Record<string, { icon: LucideIcon; tone: Tone }> = {
  safety: { icon: HeartPulse, tone: "danger" },
  equity: { icon: Users, tone: "primary" },
  accountability: { icon: ClipboardCheck, tone: "missing" },
  stewardship: { icon: PiggyBank, tone: "parking" },
  openness: { icon: Share2, tone: "ok" },
};

const SYSTEM_TONE: Record<SystemKey, Tone> = { traffic: "traffic", parking: "parking", missing: "missing", citizen: "ok", platform: "primary" };
const SYSTEM_ORDER: SystemKey[] = ["traffic", "parking", "missing", "citizen", "platform"];

export function PublicValueView() {
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="hero rounded-[1.6rem] p-5 shadow-pop sm:p-7" aria-label="공공사업의 기준">
        <h2 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">구민의 안전과 생활을 지키는 공공 AI 플랫폼</h2>
        <p className="mt-2 max-w-2xl text-sm text-white/90">
          이 플랫폼의 성과는 기술 성능이 아니라 구민의 안전과 생활이 나아졌는지로 판단합니다. 모든 시스템은 아래 다섯 가지 공공 가치를 기준으로 설계합니다.
        </p>
        <Link
          href="/citizen"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[var(--hero-from)] shadow-card transition hover:bg-white/90"
        >
          구민 공개 화면 보기
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section aria-label="다섯 가지 공공 가치" className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-5">
        {PUBLIC_VALUES.map((v) => {
          const style = VALUE_STYLE[v.id];
          const Icon = style.icon;
          return (
            <div key={v.id} className="card flex flex-col gap-2 p-5">
              <Badge tone={style.tone} className="!h-11 !w-11 justify-center !rounded-xl !p-0">
                <Icon size={20} aria-hidden="true" />
              </Badge>
              <h3 className="text-base font-extrabold tracking-tight">{v.title}</h3>
              <p className="text-sm text-muted">{v.description}</p>
            </div>
          );
        })}
      </section>

      <Card title="시스템별 공공성" hint="누가 혜택을 받고, 무엇으로 지키는가">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-y-1 text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th scope="col" className="px-3 font-medium">시스템</th>
                <th scope="col" className="px-3 font-medium">혜택을 받는 사람</th>
                <th scope="col" className="px-3 font-medium">공공 가치</th>
                <th scope="col" className="px-3 font-medium">공공성을 지키는 장치</th>
              </tr>
            </thead>
            <tbody>
              {SYSTEM_ORDER.map((key) => {
                const s = SYSTEM_PUBLIC_VALUES[key];
                return (
                  <tr key={key} className="bg-surface-2/70 align-top">
                    <th scope="row" className="rounded-l-xl px-3 py-3 text-left">
                      <Badge tone={SYSTEM_TONE[key]}>{s.name}</Badge>
                    </th>
                    <td className="px-3 py-3">{s.beneficiaries}</td>
                    <td className="px-3 py-3">{s.value}</td>
                    <td className="rounded-r-xl px-3 py-3">{s.safeguards}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted">정보 공개, 산출물 귀속, 타 자치구 공유의 범위는 제안 사항이며 계약과 도봉구 정책으로 확정합니다.</p>
      </Card>

      <Card
        title="데이터 수집 방식: 기존 자산 활용이 원칙"
        hint="대부분은 추가 CCTV 없이 가능합니다. 교통량 계수와 노상 주차 실시간 파악만 전용 장비가 필요합니다."
      >
        <ul className="flex flex-col gap-2">
          {DATA_SOURCING.map((r) => (
            <li key={r.feature} className="grid grid-cols-1 gap-x-4 gap-y-1 rounded-xl bg-surface-2 p-3.5 md:grid-cols-[8rem_1fr_auto] md:items-center">
              <Badge tone={SYSTEM_TONE[r.system]} className="justify-self-start">
                {SYSTEM_PUBLIC_VALUES[r.system].name}
              </Badge>
              <div className="min-w-0">
                <div className="text-sm font-bold">{r.feature}</div>
                <div className="text-sm text-muted">
                  {r.source} · {r.note}
                </div>
              </div>
              <Badge tone={NEED_TONE[r.need]} className="justify-self-start md:justify-self-end">
                {DEVICE_NEED_LABEL[r.need]}
              </Badge>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">
          일반적인 기술 판단입니다. 도봉구 카메라의 실제 화각·고정 여부·화질은 1차년도 적합성 조사로 확인하며, 방범 목적 영상을 교통 분석에 쓰는 것은 법적 검토가 선행되어야 합니다.
        </p>
      </Card>
    </div>
  );
}
