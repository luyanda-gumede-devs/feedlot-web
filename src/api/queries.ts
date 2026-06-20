import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiClient, ApiError } from "@/api/client";
import type {
  Animal,
  AverageDailyGain,
  Organization,
  WeighEvent,
} from "@/api/types";
import { useAuth } from "@/auth/AuthContext";
import type { Session } from "@/auth/session";

/** Centralized React Query keys for cache management. */
export const queryKeys = {
  currentOrg: (org?: string) => ["organization", "current", org] as const,
  animals: (org?: string) => ["animals", org] as const,
  animal: (id: string, org?: string) => ["animal", id, org] as const,
  weights: (id: string, org?: string) => ["animal", id, "weights", org] as const,
  adg: (id: string, org?: string) => ["animal", id, "adg", org] as const,
};

/** Don't retry auth failures — they won't fix themselves on a retry. */
function retry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.isAuthError) return false;
  return failureCount < 2;
}

type Options<T> = Omit<
  UseQueryOptions<T, ApiError, T>,
  "queryKey" | "queryFn" | "retry"
>;

function useApiQuery<T>(
  key: readonly unknown[],
  path: string,
  session: Session | null,
  options?: Options<T>,
) {
  return useQuery<T, ApiError>({
    queryKey: key,
    queryFn: ({ signal }) => apiClient.get<T>(path, session, signal),
    enabled: session != null && (options?.enabled ?? true),
    retry,
    staleTime: 30_000,
    ...options,
  });
}

export function useCurrentOrganization() {
  const { session } = useAuth();
  return useApiQuery<Organization>(
    queryKeys.currentOrg(session?.organizationId),
    "/v1/organizations/current",
    session,
  );
}

export function useAnimals() {
  const { session } = useAuth();
  return useApiQuery<Animal[]>(
    queryKeys.animals(session?.organizationId),
    "/v1/animals",
    session,
  );
}

export function useAnimal(animalId: string | undefined) {
  const { session } = useAuth();
  return useApiQuery<Animal>(
    queryKeys.animal(animalId ?? "", session?.organizationId),
    `/v1/animals/${animalId}`,
    session,
    { enabled: Boolean(animalId) },
  );
}

export function useWeights(animalId: string | undefined) {
  const { session } = useAuth();
  return useApiQuery<WeighEvent[]>(
    queryKeys.weights(animalId ?? "", session?.organizationId),
    `/v1/animals/${animalId}/weights`,
    session,
    { enabled: Boolean(animalId) },
  );
}

export function useAverageDailyGain(animalId: string | undefined) {
  const { session } = useAuth();
  return useApiQuery<AverageDailyGain>(
    queryKeys.adg(animalId ?? "", session?.organizationId),
    `/v1/animals/${animalId}/adg`,
    session,
    { enabled: Boolean(animalId) },
  );
}

