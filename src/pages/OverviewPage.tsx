import { useMemo } from "react";
import { Link } from "react-router-dom";

import { useAnimals, useCurrentOrganization } from "@/api/queries";
import { Badge, Card, StatCard } from "@/components/Card";
import { ErrorState, Loading } from "@/components/States";
import { speciesName } from "@/reference";
import { formatWeight, titleCase, toTime } from "@/lib/format";

/** Portfolio-level snapshot for lenders/admins. */
export function OverviewPage() {
  const orgQuery = useCurrentOrganization();
  const animalsQuery = useAnimals();

  const stats = useMemo(() => {
    const animals = animalsQuery.data ?? [];
    const active = animals.filter((a) => a.status === "active");
    const intakeWeights = animals
      .map((a) => (a.intake_weight_kg == null ? null : Number(a.intake_weight_kg)))
      .filter((w): w is number => w != null && !Number.isNaN(w));
    const totalIntake = intakeWeights.reduce((sum, w) => sum + w, 0);

    const bySpecies = new Map<number, number>();
    for (const a of animals) {
      bySpecies.set(a.species_id, (bySpecies.get(a.species_id) ?? 0) + 1);
    }

    return {
      total: animals.length,
      active: active.length,
      totalIntake,
      bySpecies: [...bySpecies.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [animalsQuery.data]);

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Overview</h1>
          <p className="page__subtitle">
            {orgQuery.data
              ? `Portfolio snapshot for ${orgQuery.data.name}`
              : "Portfolio snapshot"}
          </p>
        </div>
      </div>

      {animalsQuery.isLoading ? (
        <Loading label="Loading portfolio…" />
      ) : animalsQuery.isError ? (
        <ErrorState error={animalsQuery.error} onRetry={animalsQuery.refetch} />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label="Animals tracked" value={stats.total} />
            <StatCard
              label="Active"
              value={stats.active}
              hint={`${stats.total - stats.active} inactive`}
            />
            <StatCard
              label="Total intake weight"
              value={formatWeight(stats.totalIntake)}
              hint="Sum of recorded intake weights"
            />
            <StatCard
              label="Species"
              value={stats.bySpecies.length}
            />
          </div>

          <div className="grid grid--2">
            <Card
              title="Herd by species"
              action={<Link className="link" to="/animals">View all</Link>}
            >
              {stats.bySpecies.length === 0 ? (
                <p className="muted">No animals registered yet.</p>
              ) : (
                <ul className="bar-list">
                  {stats.bySpecies.map(([speciesId, count]) => {
                    const pct = stats.total ? (count / stats.total) * 100 : 0;
                    return (
                      <li key={speciesId} className="bar-list__row">
                        <span className="bar-list__label">
                          {speciesName(speciesId)}
                        </span>
                        <span className="bar-list__track">
                          <span
                            className="bar-list__fill"
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                        <span className="bar-list__value">{count}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            <Card title="Recently registered">
              <ul className="lite-list">
                {(animalsQuery.data ?? [])
                  .slice()
                  .sort(
                    (a, b) => toTime(b.created_at) - toTime(a.created_at),
                  )
                  .slice(0, 6)
                  .map((a) => (
                    <li key={a.id} className="lite-list__row">
                      <Link className="link" to={`/animals/${a.id}`}>
                        {a.visual_tag ?? a.rfid_tag ?? a.id.slice(0, 8)}
                      </Link>
                      <span className="muted">{speciesName(a.species_id)}</span>
                      <Badge tone={a.status === "active" ? "success" : "neutral"}>
                        {titleCase(a.status)}
                      </Badge>
                    </li>
                  ))}
                {(animalsQuery.data ?? []).length === 0 && (
                  <li className="muted">No animals registered yet.</li>
                )}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

