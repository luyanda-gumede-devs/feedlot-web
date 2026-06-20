/**
 * Static reference data mirrored from the database seed
 * (`packages/db/migrations/0004_reference_data.js`). The API does not yet
 * expose species/breeds endpoints, so we keep a small lookup table here to
 * render human-friendly labels. Replace with a fetched lookup when available.
 */

export const SPECIES: Record<number, string> = {
  1: "Cattle",
  2: "Sheep",
  3: "Goat",
  4: "Pig",
};

export const BREEDS: Record<number, string> = {
  1: "Bonsmara",
  2: "Brahman",
  3: "Angus",
  4: "Nguni",
  5: "Hereford",
  6: "Simmental",
  7: "Dorper",
  8: "Merino",
  9: "Boer Goat",
};

export function speciesName(id: number | null | undefined): string {
  if (id == null) return "—";
  return SPECIES[id] ?? `Species #${id}`;
}

export function breedName(id: number | null | undefined): string {
  if (id == null) return "—";
  return BREEDS[id] ?? `Breed #${id}`;
}

/** Membership roles from the `membership_role` enum (migration 0002). */
export const READ_ONLY_ROLES = ["viewer", "lender_analyst"] as const;
export const WRITE_ROLES = ["owner", "manager", "operator", "admin"] as const;

