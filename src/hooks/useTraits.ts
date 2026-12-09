import { useQuery } from "@tanstack/react-query";
import { getTrait, getTraits } from "../services/apiTrait";

// Trait slugs are only unique within a system, so cache keys include it
export const traitsQueryKey = (systemSlug: string) => ["traits", systemSlug];
export const traitQueryKey = (systemSlug: string, traitSlug: string) => [
  "trait",
  systemSlug,
  traitSlug,
];

export const traitQuery = (systemSlug: string, traitSlug: string) => ({
  queryKey: traitQueryKey(systemSlug, traitSlug),
  queryFn: () => getTrait(systemSlug, traitSlug),
});

export function useTraits(systemSlug: string) {
  return useQuery({
    queryKey: traitsQueryKey(systemSlug),
    queryFn: () => getTraits(systemSlug),
  });
}
