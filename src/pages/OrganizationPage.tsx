import { useState } from "react";

import { useCurrentOrganization } from "@/api/queries";
import { useAuth } from "@/auth/AuthContext";
import { Card } from "@/components/Card";
import { ErrorState, Loading } from "@/components/States";
import { formatDateTime, titleCase } from "@/lib/format";

/** Active organization details plus tenant-switching for multi-org users. */
export function OrganizationPage() {
  const { session, setOrganization } = useAuth();
  const orgQuery = useCurrentOrganization();
  const [orgInput, setOrgInput] = useState(session?.organizationId ?? "");

  function applyOrg() {
    setOrganization(orgInput.trim() || undefined);
  }

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Organization</h1>
          <p className="page__subtitle">The tenant you are currently acting for</p>
        </div>
      </div>

      {orgQuery.isLoading ? (
        <Loading label="Loading organization…" />
      ) : orgQuery.isError ? (
        <ErrorState error={orgQuery.error} onRetry={orgQuery.refetch} />
      ) : orgQuery.data ? (
        <div className="grid grid--2">
          <Card title={orgQuery.data.name}>
            <dl className="detail-list">
              <Row label="Legal name" value={orgQuery.data.legal_name} />
              <Row label="Type" value={titleCase(orgQuery.data.org_type)} />
              <Row label="Country" value={orgQuery.data.country_code} />
              <Row label="Timezone" value={orgQuery.data.timezone} />
              <Row label="Created" value={formatDateTime(orgQuery.data.created_at)} />
              <Row label="ID" value={orgQuery.data.id} mono />
            </dl>
          </Card>

          <Card title="Switch organization">
            <p className="muted">
              Users who belong to several organizations send an
              <code> X-Organization-Id</code> header to choose a tenant. Set it
              here; data reloads automatically.
            </p>
            <label className="field">
              <span className="field__label">Organization ID</span>
              <input
                className="field__input field__input--mono"
                value={orgInput}
                onChange={(e) => setOrgInput(e.target.value)}
                placeholder="UUID, or leave blank for your only membership"
              />
            </label>
            <button className="btn btn--primary" type="button" onClick={applyOrg}>
              Apply
            </button>
          </Card>
        </div>
      ) : null}
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string | null | undefined;
  mono?: boolean;
}) {
  return (
    <div className="detail-list__row">
      <dt>{label}</dt>
      <dd className={mono ? "mono" : undefined}>{value || "—"}</dd>
    </div>
  );
}

