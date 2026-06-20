import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { useAnimals } from "@/api/queries";
import type { Animal } from "@/api/types";
import { Badge } from "@/components/Card";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { breedName, speciesName } from "@/reference";
import { formatDate, formatWeight, titleCase } from "@/lib/format";

function statusTone(status: string) {
  switch (status) {
    case "active":
      return "success" as const;
    case "sold":
    case "transferred":
      return "info" as const;
    case "deceased":
      return "danger" as const;
    default:
      return "neutral" as const;
  }
}

function tag(animal: Animal): string {
  return animal.visual_tag ?? animal.rfid_tag ?? animal.id.slice(0, 8);
}

/** Searchable, filterable register of animals in the caller's organization. */
export function AnimalsPage() {
  const animalsQuery = useAnimals();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");

  const statuses = useMemo(() => {
    const set = new Set<string>();
    for (const a of animalsQuery.data ?? []) set.add(a.status);
    return ["all", ...[...set].sort()];
  }, [animalsQuery.data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (animalsQuery.data ?? []).filter((a) => {
      if (status !== "all" && a.status !== status) return false;
      if (!term) return true;
      return (
        tag(a).toLowerCase().includes(term) ||
        (a.visual_tag ?? "").toLowerCase().includes(term) ||
        (a.rfid_tag ?? "").toLowerCase().includes(term) ||
        speciesName(a.species_id).toLowerCase().includes(term)
      );
    });
  }, [animalsQuery.data, search, status]);

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Animals</h1>
          <p className="page__subtitle">
            {animalsQuery.data
              ? `${animalsQuery.data.length} registered`
              : "Registered animals"}
          </p>
        </div>
        <div className="toolbar">
          <input
            className="field__input"
            type="search"
            placeholder="Search tag or species…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="field__input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All statuses" : titleCase(s)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {animalsQuery.isLoading ? (
        <Loading label="Loading animals…" />
      ) : animalsQuery.isError ? (
        <ErrorState error={animalsQuery.error} onRetry={animalsQuery.refetch} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No animals match"
          hint={
            (animalsQuery.data ?? []).length === 0
              ? "This organization has no animals registered yet."
              : "Adjust your search or status filter."
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Tag</th>
                <th>Species</th>
                <th>Breed</th>
                <th>Sex</th>
                <th>Status</th>
                <th className="num">Intake wt.</th>
                <th>Intake date</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link className="link link--strong" to={`/animals/${a.id}`}>
                      {tag(a)}
                    </Link>
                  </td>
                  <td>{speciesName(a.species_id)}</td>
                  <td>{breedName(a.breed_id)}</td>
                  <td>{titleCase(a.sex)}</td>
                  <td>
                    <Badge tone={statusTone(a.status)}>{titleCase(a.status)}</Badge>
                  </td>
                  <td className="num">{formatWeight(a.intake_weight_kg)}</td>
                  <td>{formatDate(a.intake_date)}</td>
                  <td className="num">
                    <Link className="link" to={`/animals/${a.id}`}>
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

