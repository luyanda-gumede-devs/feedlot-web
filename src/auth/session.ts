/**
 * Persisted dashboard session.
 *
 * The API supports two auth modes:
 *  - OIDC bearer tokens (production) — `token` is sent as `Authorization`.
 *  - Dev header auth (AUTH_ENABLED=false) — `debugSubject` is sent as
 *    `X-Debug-Subject` (with optional `X-Debug-Email`).
 *
 * In both modes an optional `organizationId` is sent as `X-Organization-Id`
 * to pick the active tenant when the user belongs to several.
 */

export type AuthMode = "oidc" | "dev";

export interface Session {
  mode: AuthMode;
  /** OIDC access token (mode === "oidc"). */
  token?: string;
  /** Stable auth subject for dev header auth (mode === "dev"). */
  debugSubject?: string;
  /** Optional email passed alongside the dev subject. */
  debugEmail?: string;
  /** Active organization (X-Organization-Id). Optional for single-tenant users. */
  organizationId?: string;
}

const STORAGE_KEY = "feedlot.session";

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** Build the auth/tenant headers for a given session. */
export function sessionHeaders(session: Session | null): Record<string, string> {
  if (!session) return {};
  const headers: Record<string, string> = {};

  if (session.mode === "oidc" && session.token) {
    headers["Authorization"] = `Bearer ${session.token}`;
  } else if (session.mode === "dev" && session.debugSubject) {
    headers["X-Debug-Subject"] = session.debugSubject;
    if (session.debugEmail) headers["X-Debug-Email"] = session.debugEmail;
  }

  if (session.organizationId) {
    headers["X-Organization-Id"] = session.organizationId;
  }
  return headers;
}

