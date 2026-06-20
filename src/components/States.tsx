import type { ReactNode } from "react";

import { ApiError } from "@/api/client";

/** Inline spinner row for loading states. */
export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

/** Friendly error block that special-cases auth failures. */
export function ErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const isApi = error instanceof ApiError;
  const status = isApi ? error.status : undefined;
  const message =
    error instanceof Error ? error.message : "Something went wrong.";

  return (
    <div className="state state--error" role="alert">
      <strong>{status ? `Error ${status}` : "Error"}</strong>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn--ghost" onClick={onRetry} type="button">
          Try again
        </button>
      )}
    </div>
  );
}

/** Empty placeholder for zero-result collections. */
export function EmptyState({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <div className="state state--empty">
      <strong>{title}</strong>
      {hint && <p>{hint}</p>}
      {children}
    </div>
  );
}

