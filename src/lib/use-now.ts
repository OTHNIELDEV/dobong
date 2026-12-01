"use client";

import { useSyncExternalStore } from "react";

/**
 * 1초마다 갱신되는 현재 시각. 서버 렌더링·하이드레이션 중에는 null 을 돌려
 * 시각 불일치(hydration mismatch)를 막는다.
 */
let current: number | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function tick() {
  current = Date.now();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    timer = setInterval(tick, 1000);
    queueMicrotask(tick);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export function useNow(): Date | null {
  const ms = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  return ms === null ? null : new Date(ms);
}

/** 시연 기준 시각. 실시간 시각을 아직 모를 때(서버 렌더링) 쓰는 기본값 */
export const DEMO_HOUR = 14;
