import { Link, useParams } from "react-router-dom";

import {
  useAnimal,
  useAverageDailyGain,
  useWeights,
} from "@/api/queries";
import { Badge, Card, StatCard } from "@/components/Card";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { WeightChart } from "@/components/WeightChart";
import { breedName, speciesName } from "@/reference";
import {
  formatAdg,
  formatDate,
  formatDateTime,
  formatWeight,
  titleCase,
  toTime,
} from "@/lib/format";

/** Detailed dossier for one animal: profile, ADG, and auditable weight trail. */
export function AnimalDetailPage() {
  const { animalId } = useParams<{ animalId: string }>();
  const animalQuery = useAnimal(animalId);
  const weightsQuery = useWeights(animalId);
  const adgQuery = useAverageDailyGain(animalId);

  if (animalQuery.isLoading) return <Loading label="Loading animal…" />;
  if (animalQuery.isError)
    return (
      <div className="page">
        <BackLink />
        <ErrorState error={animalQuery.error} onRetry={animalQuery.refetch} />
      </div>
    );

  const animal = animalQuery.data;
  if (!animal) return null;

  const tag = animal.visual_tag ?? animal.rfid_tag ?? animal.id.slice(0, 8);
  const adg = adgQuery.data;

  const weights = (weightsQuery.data ?? [])
    .slice()
    .sort((a, b) => toTime(b.measured_at) - toTime(a.measured_at));

  return (
    <div className="page">
      <BackLink />

      <div className="page__head">
        <div>
          <h1 className="page__title">{tag}</h1>
          <p className="page__subtitle">
            {speciesName(animal.species_id)} · {breedName(animal.breed_id)} ·{" "}
            {titleCase(animal.sex)}
          </p>
        </div>
        <Badge tone={animal.status === "active" ? "success" : "neutral"}>
          {titleCase(animal.status)}
        </Badge>
      </div>

      <div className="stat-grid">
        <StatCard
          label="Latest weight"
          value={formatWeight(adg?.latest_weight_kg)}
          hint={adg?.latest_measured_at ? formatDate(adg.latest_measured_at) : undefined}
        />
        <StatCard
          label="Start weight"
          value={formatWeight(adg?.start_weight_kg)}
          hint={adg?.start_measured_at ? formatDate(adg.start_measured_at) : undefined}
        />
        <StatCard label="Avg. daily gain" value={formatAdg(adg?.adg_kg_per_day)} />
        <StatCard
          label="Days on feed"
          value={adg?.days_on_feed ?? "—"}
        />
      </div>

      <div className="grid grid--2-1">
        <Card title="Weight trend">
          {weightsQuery.isLoading ? (
            <Loading />
          ) : weightsQuery.isError ? (
            <ErrorState error={weightsQuery.error} onRetry={weightsQuery.refetch} />
          ) : (
            <WeightChart weights={weightsQuery.data ?? []} />
          )}
        </Card>

        <Card title="Profile">
          <dl className="detail-list">
            <Field label="Visual tag" value={animal.visual_tag} />
            <Field label="RFID tag" value={animal.rfid_tag} mono />
            <Field label="Date of birth" value={formatDate(animal.date_of_birth)} />
            <Field label="Intake date" value={formatDate(animal.intake_date)} />
            <Field
              label="Intake weight"
              value={formatWeight(animal.intake_weight_kg)}
            />
            <Field label="Registered" value={formatDateTime(animal.created_at)} />
            <Field label="Animal ID" value={animal.id} mono />
          </dl>
        </Card>
      </div>

      <Card
        title="Weight history"
        action={
          <span className="muted">
            {weights.length} {weights.length === 1 ? "record" : "records"}
          </span>
        }
      >
        {weightsQuery.isLoading ? (
          <Loading />
        ) : weights.length === 0 ? (
          <EmptyState
            title="No weights recorded"
            hint="Field captures will appear here as an append-only audit trail."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Measured at</th>
                  <th className="num">Weight</th>
                  <th>Source</th>
                  <th>Recorded</th>
                </tr>
              </thead>
              <tbody>
                {weights.map((w) => (
                  <tr key={w.id}>
                    <td>{formatDateTime(w.measured_at)}</td>
                    <td className="num">{formatWeight(w.weight_kg)}</td>
                    <td>
                      <Badge tone="neutral">{titleCase(w.source)}</Badge>
                    </td>
                    <td className="muted">{formatDateTime(w.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function BackLink() {
  return (
    <Link className="link link--back" to="/animals">
      ← Back to animals
    </Link>
  );
}

function Field({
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

