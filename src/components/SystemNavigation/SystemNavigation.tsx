import { useLocation } from "react-router-dom";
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

// Paths compare without a trailing slash
const samePath = (a: string, b: string) => a.replace(/\/$/, "") === b.replace(/\/$/, "");

// Sections (e.g. Races) > items (e.g. a race) > sub items (e.g. its subraces,
// or a role's subroles). The current page's row is active, and rows leading
// to it start open.
const SystemNavigation: React.FC<SystemNavigationProps> = ({
  navigation,
  systemSlug,
  buildUrl,
}) => {
  const { pathname } = useLocation();

  return (
    <SidebarNav label="System">
      {navigation.map((item) => {
        const children = (item.children ?? []).map((child) => {
          const href = buildUrl(systemSlug, item.slug, child.slug);
          const grandchildren = (child.children ?? []).map((grandchild) => {
            const grandchildHref = buildUrl(systemSlug, item.slug, grandchild.path ?? grandchild.slug);
            return { ...grandchild, href: grandchildHref, isCurrent: samePath(grandchildHref, pathname) };
          });
          return { ...child, href, grandchildren, isCurrent: samePath(href, pathname) };
        });
        const containsCurrent = children.some(
          (child) => child.isCurrent || child.grandchildren.some((grandchild) => grandchild.isCurrent),
        );

        return (
          <SidebarNavSection
            key={item.slug || item.name}
            label={item.name}
            href={buildUrl(systemSlug, item.slug || undefined)}
            defaultOpen={containsCurrent}
          >
            {children.map((child) => (
              <SidebarNavItem
                key={child.slug}
                label={child.name}
                href={child.href}
                active={child.isCurrent}
                defaultOpen={
                  child.isCurrent || child.grandchildren.some((grandchild) => grandchild.isCurrent)
                }
              >
                {child.grandchildren.map((grandchild) => (
                  <SidebarNavSubItem
                    key={grandchild.slug}
                    href={grandchild.href}
                    active={grandchild.isCurrent}
                  >
                    {grandchild.name}
                  </SidebarNavSubItem>
                ))}
              </SidebarNavItem>
            ))}
          </SidebarNavSection>
        );
      })}
    </SidebarNav>
  );
};

export default SystemNavigation;
