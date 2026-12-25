import { useQuery } from "@tanstack/react-query";
import { rolesQuery } from "../loaders/rolesLoader";
import { RoleListQuery } from "../services/apiSystem";

/** A system's roles as summaries, by name, for a search (every role without one) */
export const useRoles = (systemSlug: string, query: RoleListQuery = {}) => useQuery(rolesQuery(systemSlug, query));
