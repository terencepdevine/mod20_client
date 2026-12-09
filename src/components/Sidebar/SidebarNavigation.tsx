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

  const { navigation, systemSlug } = data;

  return (
    <SystemNavigation
      navigation={navigation}
      systemSlug={systemSlug}
      buildUrl={buildNavigationUrl}
    />
  );
};

export default SidebarNavigation;
