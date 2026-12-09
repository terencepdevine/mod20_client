import { useState } from "react";
import { NavLink, useParams, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  buildClassName,
  NAVIGATION_ANIMATION,
} from "./SidebarNavigation.types";
import IconUnorderedList from "../IconUnorderedList/IconUnorderedList";
import IconBook from "../IconBook/IconBook";

const RulesetNavigation: React.FC = () => {
  const { systemSlug } = useParams();
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(false);

  const rulesets = [
    { name: "Core Ruleset", path: "" },
    { name: "Game Master Guide", path: "game-master-ruleset" },
    { name: "World and Setting", path: "world-and-setting-ruleset" },
  ];

  const isActive = (path: string) => {
    if (path === "") {
      const isInOtherRuleset = rulesets
        .slice(1)
        .some((ruleset) => location.pathname.includes(`/${ruleset.path}`));
      return !isInOtherRuleset;
    }
    return location.pathname.includes(`/${path}`);
  };

  const currentRuleset =
    rulesets.find((ruleset) => isActive(ruleset.path)) || rulesets[0];

  return (
    <nav className="nav-sidebar nav-sidebar--ruleset">
      <ul className="nav-sidebar__list">
        <li
          className={buildClassName("nav-sidebar__item", {
            expanded: isExpanded,
          })}
        >
          <div
            className="nav-sidebar__link"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ cursor: "pointer" }}
          >
            <span className="nav-sidebar__text">
              <IconBook className="w-5 h-5" />
              {currentRuleset.name}
            </span>
            <button
              className="nav-sidebar__toggle"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              aria-label={`Toggle ${currentRuleset.name} section`}
            >
              <IconUnorderedList />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={NAVIGATION_ANIMATION}
                style={{ overflow: "hidden" }}
              >
                <ul className="nav-sidebar__sub-list">
                  {rulesets.map((ruleset) => (
                    <li key={ruleset.path} className="nav-sidebar__sub-item">
                      <NavLink
                        to={`/systems/${systemSlug}${ruleset.path ? `/${ruleset.path}` : ""}`}
                        className={() =>
                          buildClassName("nav-sidebar__sub-link", {
                            active: isActive(ruleset.path),
                          })
                        }
                      >
                        {ruleset.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      </ul>
    </nav>
  );
};

export default RulesetNavigation;
