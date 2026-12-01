/** 브라우저에서 내부 API 를 호출하는 얇은 래퍼. 실패 시 사용자에게 보여 줄 메시지를 담아 던진다. */
export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

async function parse<T>(res: Response): Promise<T> {
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      body && typeof body === "object" && "error" in body
        ? String((body as { error: { message?: string } }).error?.message ?? "")
        : "";
    throw new ApiClientError(message || "요청을 처리하지 못했습니다.", res.status);
  }
  return body as T;
}

export async function getJson<T>(url: string): Promise<T> {
  return parse<T>(await fetch(url, { cache: "no-store" }));
}

export async function postJson<T>(url: string, payload: unknown): Promise<T> {
  return parse<T>(
    await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
  );
}

export const errorMessage = (err: unknown) =>
  err instanceof ApiClientError ? err.message : "서버에 연결하지 못했습니다. 네트워크 상태를 확인해 주세요.";
