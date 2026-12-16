import { useLocation, useParams } from "react-router-dom";
import { SidebarNav, SidebarNavItem, SidebarNavSection } from "@mds/ui";
import IconBook from "../IconBook/IconBook";

const rulesets = [
  { name: "Core Ruleset", path: "" },
  { name: "Game Master Guide", path: "game-master-ruleset" },
  { name: "World and Setting", path: "world-and-setting-ruleset" },
];

// Switches between the system's rulesets; the section is labeled with the
// one being viewed
const RulesetNavigation: React.FC = () => {
  const { systemSlug } = useParams();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "") {
      return !rulesets
        .slice(1)
        .some((ruleset) => location.pathname.includes(`/${ruleset.path}`));
    }
    return location.pathname.includes(`/${path}`);
  };

  const currentRuleset =
    rulesets.find((ruleset) => isActive(ruleset.path)) ?? rulesets[0];

  return (
    <SidebarNav label="Rulesets" className="main__sidebar-rulesets">
      <SidebarNavSection label={currentRuleset.name} icon={<IconBook />}>
        {rulesets.map((ruleset) => (
          <SidebarNavItem
            key={ruleset.path}
            label={ruleset.name}
            href={`/systems/${systemSlug}${ruleset.path ? `/${ruleset.path}` : ""}`}
            active={isActive(ruleset.path)}
          />
        ))}
      </SidebarNavSection>
    </SidebarNav>
  );
};

export default RulesetNavigation;
