import { type Session, sessionHeaders } from "@/auth/session";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(
  /\/$/,
  "",
);

/** Error thrown for any non-2xx API response, carrying status + detail. */
export class ApiError extends Error {
  readonly status: number;
  readonly detail: string;

  constructor(status: number, detail: string) {
    super(detail || `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }

  /** 401/403 — the caller should re-authenticate or lacks access. */
  get isAuthError(): boolean {
    return this.status === 401 || this.status === 403;
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  session?: Session | null;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, session, signal } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...sessionHeaders(session ?? null),
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (cause) {
    throw new ApiError(0, "Network error — is the API reachable?");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const detail =
      (payload && typeof payload === "object" && "detail" in payload
        ? String((payload as { detail: unknown }).detail)
        : null) ?? response.statusText;
    throw new ApiError(response.status, detail);
  }

  return payload as T;
}

/** Thin verb helpers bound to the JSON request pipeline. */
export const apiClient = {
  get: <T>(path: string, session?: Session | null, signal?: AbortSignal) =>
    request<T>(path, { method: "GET", session, signal }),
  post: <T>(path: string, body: unknown, session?: Session | null) =>
    request<T>(path, { method: "POST", body, session }),
};

export { API_BASE_URL };

