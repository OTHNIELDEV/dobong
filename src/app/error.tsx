"use client";

import { useEffect } from "react";

/** 화면 단위 오류 경계. 한 화면의 오류가 전체 관제 화면을 멈추지 않게 한다. */
export default function ErrorBoundary({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error("[ui] 화면 오류", error);
  }, [error]);

  return (
    <div role="alert" className="card mx-auto mt-10 flex max-w-md flex-col items-center gap-3 p-8 text-center">
      <h2 className="text-xl font-extrabold">화면을 표시하지 못했습니다</h2>
      <p className="text-sm text-muted">일시적인 문제일 수 있습니다. 다시 시도해도 같으면 시스템 담당자에게 알려 주세요.</p>
      {error.digest && <p className="font-mono text-xs text-muted">오류 코드 {error.digest}</p>}
      <button type="button" className="btn-primary text-sm" onClick={() => retry()}>
        다시 시도
      </button>
    </div>
  );
}
