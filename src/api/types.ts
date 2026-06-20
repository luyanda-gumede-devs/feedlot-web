/**
 * Public API types for the dashboard.
 *
 * Object shapes are **generated** from the backend's OpenAPI document
 * (`openapi.json` → `src/api/schema.d.ts` via `npm run api:types`). This module
 * only aliases the generated component schemas to the friendly names the rest of
 * the app imports, so a field change on the API surfaces here as a type error
 * instead of silently drifting. Regenerate with `npm run api:types` (committed
 * contract) or `npm run api:types:live` (running API).
 */

import type { components } from "@/api/schema";

type Schemas = components["schemas"];

// --- Generated object shapes (single source of truth) ----------------------

export type Organization = Schemas["OrganizationRead"];
export type OrganizationCreate = Schemas["OrganizationCreate"];
export type Animal = Schemas["AnimalRead"];
export type AnimalCreate = Schemas["AnimalCreate"];
export type WeighEvent = Schemas["WeighEventRead"];
export type WeighEventCreate = Schemas["WeighEventCreate"];
export type AverageDailyGain = Schemas["AverageDailyGain"];

// --- Stable scalar aliases -------------------------------------------------
// Presentation-only nominal hints; the wire format is plain JSON strings.

export type Uuid = string;
/** ISO-8601 datetime with offset, e.g. "2026-06-20T08:30:00+02:00". */
export type IsoDateTime = string;
/** ISO-8601 calendar date, e.g. "2026-06-20". */
export type IsoDate = string;

// --- Enum unions -----------------------------------------------------------
// Derived from the *create* schemas, where the API preserves the literal enum.
// Read schemas expose these as plain `string`, so we keep the closed unions
// here for use in forms/filters.

export type OrgType = NonNullable<OrganizationCreate["org_type"]>;
export type AnimalSex = NonNullable<AnimalCreate["sex"]>;
export type WeighSource = NonNullable<WeighEventCreate["source"]>;

/** Mirrors the `animal_status` domain; AnimalRead returns it as a string. */
export type AnimalStatus =
  | "active"
  | "sold"
  | "deceased"
  | "transferred"
  | "archived";

