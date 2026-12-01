import "server-only";

/**
 * 인증·권한(RBAC) 경계.
 *
 * 현재는 시연용 고정 세션을 돌려준다. 실제 운영 전에 반드시 행정 통합인증(SSO) 등
 * 기관 표준 인증으로 교체해야 한다 — docs/SECURITY-PRIVACY.md "운영 전 필수 항목" 참고.
 * API 라우트는 모두 `getSession` + `assertPermission` 을 거치므로 교체 지점은 이 파일 하나다.
 */

export type Permission = "dashboard:view" | "traffic:view" | "parking:view" | "missing:search" | "missing:act" | "audit:view";

export type Role = "operator" | "admin" | "viewer";

export interface Session {
  userId: string;
  name: string;
  role: Role;
  permissions: readonly Permission[];
  demo: boolean;
}

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  viewer: ["dashboard:view", "traffic:view", "parking:view"],
  operator: ["dashboard:view", "traffic:view", "parking:view", "missing:search", "missing:act", "audit:view"],
  admin: ["dashboard:view", "traffic:view", "parking:view", "missing:search", "missing:act", "audit:view"],
};

export class PermissionError extends Error {
  constructor(public readonly permission: Permission) {
    super(`권한이 없습니다: ${permission}`);
  }
}

export async function getSession(): Promise<Session> {
  return {
    userId: "demo-operator",
    name: "관제요원(시연)",
    role: "operator",
    permissions: ROLE_PERMISSIONS.operator,
    demo: true,
  };
}

export function assertPermission(session: Session, permission: Permission): void {
  if (!session.permissions.includes(permission)) throw new PermissionError(permission);
}
