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
 * Third-level navigation item (e.g., variant races like "Mountain Dwarf")
 */
export interface NavigationGrandchild {
  name: string;
  slug: string;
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
// Component Prop Types
// =============================================================================

/**
 * Props for SidebarNavigationItem component (top-level)
 */
export interface SidebarNavigationItemProps {
  systemSlug: string;
  item: NavigationItem;
}

/**
 * Props for ChildItem component (second-level)
 */
export interface ChildItemProps {
  child: NavigationChild;
  systemSlug: string;
  parentSlug: string;
  sectionSlug: string | undefined;
}

// =============================================================================
// Animation Configuration
// =============================================================================

/**
 * Consistent animation configuration for all navigation transitions
 */
export const NAVIGATION_ANIMATION = {
  duration: 0.15,
  ease: "easeInOut",
} as const;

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

// =============================================================================
// ClassName Utilities
// =============================================================================

/**
 * Builds a className string with optional modifiers
 *
 * @param baseClass - Base CSS class name
 * @param modifiers - Object with modifier names as keys and boolean conditions as values
 * @returns Combined className string
 *
 * @example
 * buildClassName("nav-sidebar__item", {
 *   expanded: isOpen,
 *   active: isActive
 * })
 * // => "nav-sidebar__item nav-sidebar__item--expanded"
 */
export const buildClassName = (
  baseClass: string,
  modifiers?: Record<string, boolean>,
): string => {
  let className = baseClass;

  if (modifiers) {
    Object.entries(modifiers).forEach(([modifier, condition]) => {
      if (condition) {
        className += ` ${baseClass}--${modifier}`;
      }
    });
  }

  return className;
};
