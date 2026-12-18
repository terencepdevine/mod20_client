/**
 * Sidebar Navigation Types and Utilities
 *
 * Shared types, constants, and helper functions for the hierarchical
 * navigation sidebar system.
 */

// =============================================================================
// Navigation Data Types
// =============================================================================

/**
 * Third-level navigation item (e.g., variant races like "Mountain Dwarf", or
 * subroles like "Champion")
 */
export interface NavigationGrandchild {
  name: string;
  slug: string;
  // The URL path below its section when it isn't just the slug: subroles
  // live under their role ("fighter/subroles/champion")
  path?: string;
}

/**
 * Second-level navigation item (e.g., specific races like "Dwarf")
 * Can optionally contain grandchildren (variants)
 */
export interface NavigationChild {
  name: string;
  slug: string;
  children?: NavigationGrandchild[];
}

/**
 * Top-level navigation item (e.g., system sections like "Races", "Roles")
 * Can optionally contain children
 */
export interface NavigationItem {
  name: string;
  slug: string;
  children?: NavigationChild[];
}

// =============================================================================
// URL Generation Utilities
// =============================================================================

/**
 * Builds a navigation URL for the sidebar
 *
 * @param systemSlug - The system identifier
 * @param sectionSlug - Optional section slug (e.g., "races")
 * @param childSlug - Optional child slug (e.g., "dwarf")
 * @returns Formatted URL path
 *
 * @example
 * buildNavigationUrl("cyberutalist-2345")
 * // => "/systems/cyberutalist-2345"
 *
 * buildNavigationUrl("cyberutalist-2345", "races")
 * // => "/systems/cyberutalist-2345/races"
 *
 * buildNavigationUrl("cyberutalist-2345", "races", "dwarf")
 * // => "/systems/cyberutalist-2345/races/dwarf"
 */
export const buildNavigationUrl = (
  systemSlug: string,
  sectionSlug?: string,
  childSlug?: string,
): string => {
  let url = `/systems/${systemSlug}`;

  if (sectionSlug) {
    url += `/${sectionSlug}`;
  }

  if (childSlug) {
    url += `/${childSlug}`;
  }

  return url;
};
