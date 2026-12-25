import { useQueries, useQuery } from "@tanstack/react-query";
import { RoleListSummary, SubroleListSummary } from "@mod20/types";
import { rolesQuery } from "../loaders/rolesLoader";
import { getSubroles } from "../services/apiSubrole";

export interface PowerCasters {
  roles: RoleListSummary[]; // Roles that cast with the power system
  // Subroles that cast with it, or whose role does (a domain's spells)
  subroles: SubroleListSummary[];
  isPending: boolean;
}

const castsWith = (owner: { powerSystems: string[] }, powerSystemId: string) => owner.powerSystems.includes(powerSystemId);

/**
 * The roles and subroles whose power lists can hold a power system's
 * powers (the API's rule): roles that cast with it, and subroles that do or
 * whose role does
 */
export const usePowerCasters = (systemSlug: string, powerSystemId: string): PowerCasters => {
  const { data: roles = [], isPending } = useQuery(rolesQuery(systemSlug));
  const subroleQueries = useQueries({
    queries: roles.map((role) => ({
      queryKey: ["subroles", systemSlug, role.slug],
      queryFn: () => getSubroles(systemSlug, role.slug),
    })),
  });

  const casterRoles = roles.filter((role) => castsWith(role, powerSystemId));
  const subroles = roles.flatMap((role, index) =>
    (subroleQueries[index]?.data ?? []).filter(
      (subrole) => castsWith(subrole, powerSystemId) || castsWith(role, powerSystemId),
    ),
  );

  return {
    roles: casterRoles,
    subroles,
    isPending: isPending || subroleQueries.some((query) => query.isPending),
  };
};
