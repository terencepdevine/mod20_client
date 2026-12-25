import { QueryClient } from "@tanstack/react-query";

/**
 * What to refresh after a race, role or subrole changes: the system's
 * summaries of it (every search) and the navigation, which lists them. A
 * system response no longer carries its races and roles.
 */

export const refreshRaces = (queryClient: QueryClient, systemSlug: string) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["races", systemSlug] }),
    queryClient.invalidateQueries({ queryKey: ["systemNavigation", systemSlug] }),
  ]);

export const refreshRoles = (queryClient: QueryClient, systemSlug: string) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["roles", systemSlug] }),
    queryClient.invalidateQueries({ queryKey: ["systemNavigation", systemSlug] }),
  ]);

// The role page lists its subroles too
export const refreshSubroles = (queryClient: QueryClient, systemSlug: string, roleSlug: string) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["subroles", systemSlug, roleSlug] }),
    queryClient.invalidateQueries({ queryKey: ["role", systemSlug, roleSlug] }),
    queryClient.invalidateQueries({ queryKey: ["systemNavigation", systemSlug] }),
  ]);
