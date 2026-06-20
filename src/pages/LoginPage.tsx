import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "@/auth/AuthContext";
import type { AuthMode, Session } from "@/auth/session";

const DEV_AUTH_ENABLED = import.meta.env.VITE_DEV_AUTH === "true";

/**
 * Sign-in screen.
 *
 * Supports the API's two auth modes:
 *  - "dev": send an X-Debug-Subject (used when the API runs AUTH_ENABLED=false).
 *  - "oidc": paste an access token obtained from Keycloak/Auth0.
 *
 * A full OIDC redirect/PKCE flow can replace the token field later without
 * touching the rest of the app — it only needs to produce a Session.
 */
export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [mode, setMode] = useState<AuthMode>(DEV_AUTH_ENABLED ? "dev" : "oidc");
  const [debugSubject, setDebugSubject] = useState("");
  const [debugEmail, setDebugEmail] = useState("");
  const [token, setToken] = useState("");
  const [organizationId, setOrganizationId] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const session: Session =
      mode === "dev"
        ? {
            mode,
            debugSubject: debugSubject.trim(),
            debugEmail: debugEmail.trim() || undefined,
            organizationId: organizationId.trim() || undefined,
          }
        : {
            mode,
            token: token.trim(),
            organizationId: organizationId.trim() || undefined,
          };

    signIn(session);
    navigate(from, { replace: true });
  }

  const canSubmit =
    mode === "dev" ? debugSubject.trim().length > 0 : token.trim().length > 0;

  return (
    <div className="auth">
      <form className="auth__card" onSubmit={handleSubmit}>
        <div className="auth__brand">
          <span className="brand__mark">▲</span>
          <span className="brand__name">Feedlot</span>
        </div>
        <h1 className="auth__title">Lender &amp; admin sign-in</h1>
        <p className="auth__subtitle">
          Access auditable herd weight history and collateral valuation.
        </p>

        {DEV_AUTH_ENABLED && (
          <div className="segmented" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "dev"}
              className={`segmented__btn${mode === "dev" ? " segmented__btn--active" : ""}`}
              onClick={() => setMode("dev")}
            >
              Dev header
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "oidc"}
              className={`segmented__btn${mode === "oidc" ? " segmented__btn--active" : ""}`}
              onClick={() => setMode("oidc")}
            >
              OIDC token
            </button>
          </div>
        )}

        {mode === "dev" ? (
          <>
            <label className="field">
              <span className="field__label">Debug subject (auth_subject)</span>
              <input
                className="field__input"
                value={debugSubject}
                onChange={(e) => setDebugSubject(e.target.value)}
                placeholder="e.g. lender-analyst-1"
                autoFocus
              />
            </label>
            <label className="field">
              <span className="field__label">Email (optional)</span>
              <input
                className="field__input"
                type="email"
                value={debugEmail}
                onChange={(e) => setDebugEmail(e.target.value)}
                placeholder="analyst@bank.example"
              />
            </label>
          </>
        ) : (
          <label className="field">
            <span className="field__label">Access token</span>
            <textarea
              className="field__input field__input--mono"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste an OIDC bearer token"
              rows={3}
              autoFocus
            />
          </label>
        )}

        <label className="field">
          <span className="field__label">Organization ID (optional)</span>
          <input
            className="field__input field__input--mono"
            value={organizationId}
            onChange={(e) => setOrganizationId(e.target.value)}
            placeholder="X-Organization-Id (UUID) for multi-tenant users"
          />
        </label>

        <button className="btn btn--primary btn--block" type="submit" disabled={!canSubmit}>
          Continue
        </button>

        <p className="auth__hint">
          {mode === "dev"
            ? "Sends X-Debug-Subject — works when the API runs with AUTH_ENABLED=false."
            : "Sends Authorization: Bearer — for an API with OIDC enabled."}
        </p>
      </form>
    </div>
  );
}

