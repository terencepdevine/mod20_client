import { useParams } from "react-router-dom";
import {
  SidebarNav,
  SidebarNavItem,
  SidebarNavSection,
  SidebarNavSubItem,
} from "@mds/ui";
import { NavigationItem } from "../Sidebar/SidebarNavigation.types";

export interface SystemNavigationProps {
  navigation: NavigationItem[];
  systemSlug: string;
  buildUrl: (systemSlug: string, sectionSlug?: string, childSlug?: string) => string;
}

// Sections (e.g. Races) > items (e.g. a race) > sub items (e.g. its subraces).
// Rows leading to the current page start open.
const SystemNavigation: React.FC<SystemNavigationProps> = ({
  navigation,
  systemSlug,
  buildUrl,
}) => {
  const { sectionSlug } = useParams();

  return (
    <SidebarNav label="System">
      {navigation.map((item) => {
        const children = item.children ?? [];
        const containsCurrent = children.some(
          (child) =>
            child.slug === sectionSlug ||
            child.children?.some((grandchild) => grandchild.slug === sectionSlug),
        );

        return (
          <SidebarNavSection
            key={item.slug || item.name}
            label={item.name}
            href={buildUrl(systemSlug, item.slug || undefined)}
            defaultOpen={containsCurrent}
          >
            {children.map((child) => {
              const grandchildren = child.children ?? [];
              const isCurrent = child.slug === sectionSlug;

              return (
                <SidebarNavItem
                  key={child.slug}
                  label={child.name}
                  href={buildUrl(systemSlug, item.slug, child.slug)}
                  active={isCurrent}
                  defaultOpen={
                    isCurrent ||
                    grandchildren.some((grandchild) => grandchild.slug === sectionSlug)
                  }
                >
                  {grandchildren.map((grandchild) => (
                    <SidebarNavSubItem
                      key={grandchild.slug}
                      href={buildUrl(systemSlug, item.slug, grandchild.slug)}
                      active={grandchild.slug === sectionSlug}
                    >
                      {grandchild.name}
                    </SidebarNavSubItem>
                  ))}
                </SidebarNavItem>
              );
            })}
          </SidebarNavSection>
        );
      })}
    </SidebarNav>
  );
};

export default SystemNavigation;
