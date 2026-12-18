import { useSystemNavigation } from "../../hooks/useProvider";
import SystemNavigation from "../SystemNavigation";
import { buildNavigationUrl } from "./SidebarNavigation.types";

/**
 * SidebarNavigation Component
 *
 * Renders the hierarchical navigation sidebar for a gaming system.
 * Displays three levels of navigation:
 * - Top level: System sections (e.g., Introduction, Races, Roles)
 * - Second level: Individual items (e.g., specific races)
 * - Third level: Variants (e.g., variant races like Mountain Dwarf, Wood Elf)
 *
 * Each section manages its own state independently, allowing multiple
 * sections to be open simultaneously.
 */
const SidebarNavigation: React.FC = () => {
  const { data, isPending, isError, error } = useSystemNavigation();

  // Loading state
  if (isPending) {
    return <h1>Loading...</h1>;
  }

  // Error state
  if (isError && error !== null) {
    return <h1>Error: {error.message || "Something went wrong"}</h1>;
  }

  // Missing data state
  if (!data) {
    return <div>Error: Navigation data is missing.</div>;
  }

  const { systemSlug } = data;

  // A role's children are its subroles, whose pages live under the role
  const navigation = data.navigation.map((item) =>
    item.slug === "roles"
      ? {
          ...item,
          children: item.children.map((role) => ({
            ...role,
            children: role.children?.map((subrole) => ({
              ...subrole,
              path: `${role.slug}/subroles/${subrole.slug}`,
            })),
          })),
        }
      : item,
  );

  return (
    <SystemNavigation
      navigation={navigation}
      systemSlug={systemSlug}
      buildUrl={buildNavigationUrl}
    />
  );
};

export default SidebarNavigation;
