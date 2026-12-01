import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { CitizenView } from "@/features/citizen/CitizenView";
import { getCitizenBrief } from "@/server/citizen";

export const metadata: Metadata = {
  title: "생활교통 안내",
  description: "도봉구 주요 도로 혼잡 예보와 공영주차장 잔여 면수 안내 (시연)",
};

/** 요청 시점의 서울 시각으로 공개용 요약을 만든다. 원본 데이터는 화면으로 넘기지 않는다. */
async function CitizenContent() {
  await connection();
  return <CitizenView initial={await getCitizenBrief()} />;
}

function CitizenLoading() {
  return (
    <div role="status" aria-label="교통 정보를 불러오는 중" className="flex flex-col gap-4 sm:gap-5">
      <div className="h-48 animate-pulse rounded-[1.6rem] bg-surface-2" />
      <div className="h-40 animate-pulse rounded-[1.25rem] bg-surface-2" />
      <div className="h-96 animate-pulse rounded-[1.25rem] bg-surface-2" />
    </div>
  );
}

/**
 * 구민 공개 화면. 실종자·CCTV·접근 기록 데이터는 이 화면에 넘기지 않는다 (공개 대상이 아님).
 * 화면 틀은 정적으로 만들고, 예보 본문은 요청 시점에 채운다.
 */
export default function CitizenPage() {
  return (
    <Suspense fallback={<CitizenLoading />}>
      <CitizenContent />
    </Suspense>
  );
}
