import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDownIcon } from "@heroicons/react/16/solid";
import {
  NavigationItem,
  NavigationChild,
  buildClassName,
  NAVIGATION_ANIMATION,
} from "../Sidebar/SidebarNavigation.types";

export interface SystemNavigationProps {
  navigation: NavigationItem[];
  systemSlug: string;
  buildUrl: (systemSlug: string, sectionSlug?: string, childSlug?: string) => string;
}

interface ChildItemProps {
  child: NavigationChild;
  systemSlug: string;
  parentSlug: string;
  sectionSlug: string | undefined;
  buildUrl: (systemSlug: string, sectionSlug?: string, childSlug?: string) => string;
}

const ChildItem: React.FC<ChildItemProps> = ({
  child,
  systemSlug,
  parentSlug,
  sectionSlug,
  buildUrl,
}) => {
  const hasSubChildren = child.children && child.children.length > 0;
  const isActive = sectionSlug === child.slug;
  const hasActiveSubChild =
    hasSubChildren &&
    child.children!.some((subChild) => subChild.slug === sectionSlug);
  const [isExpanded, setIsExpanded] = useState(isActive || !!hasActiveSubChild);

  return (
    <li
      className={buildClassName("nav-sidebar__sub-item", {
        expanded: isExpanded,
      })}
    >
      <Link
        to={buildUrl(systemSlug, parentSlug, child.slug)}
        className={buildClassName("nav-sidebar__sub-link", {
          active: isActive,
        })}
        onClick={() => {
          if (hasSubChildren && !isExpanded) {
            setIsExpanded(true);
          }
        }}
      >
        <span>{child.name}</span>
        {hasSubChildren && (
          <button
            className="nav-sidebar__toggle"
            onClick={(e) => {
              e.preventDefault();
              setIsExpanded(!isExpanded);
            }}
            aria-label={`Toggle ${child.name} variants`}
          >
            <ChevronDownIcon className="nav-sidebar__toggle-icon" />
          </button>
        )}
      </Link>

      <AnimatePresence initial={false}>
        {hasSubChildren && isExpanded && (
          <motion.ul
            className="nav-sidebar__sub-list"
            initial={{ height: 0, opacity: 1 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={NAVIGATION_ANIMATION}
            style={{ overflow: "hidden" }}
          >
            {child.children!.map((subChild) => (
              <li key={subChild.slug} className="nav-sidebar__sub-item">
                <Link
                  to={buildUrl(systemSlug, parentSlug, subChild.slug)}
                  className={buildClassName("nav-sidebar__sub-link", {
                    active: sectionSlug === subChild.slug,
                  })}
                >
                  {subChild.name}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
};

interface NavigationItemComponentProps {
  systemSlug: string;
  item: NavigationItem;
  buildUrl: (systemSlug: string, sectionSlug?: string, childSlug?: string) => string;
}

const NavigationItemComponent: React.FC<NavigationItemComponentProps> = ({
  systemSlug,
  item,
  buildUrl,
}) => {
  const { sectionSlug } = useParams();
  const hasChildren = item.children && item.children.length > 0;
  const isActiveSection =
    hasChildren &&
    item.children!.some((child) => {
      if (child.slug === sectionSlug) return true;
      if (child.children) {
        return child.children.some(
          (grandchild) => grandchild.slug === sectionSlug,
        );
      }
      return false;
    });
  const [isExpanded, setIsExpanded] = useState(!!isActiveSection);

  return (
    <li
      className={buildClassName("nav-sidebar__item", { expanded: isExpanded })}
    >
      <Link
        to={buildUrl(systemSlug, item.slug || undefined)}
        className="nav-sidebar__link"
        onClick={() => {
          if (hasChildren && !isExpanded) {
            setIsExpanded(true);
          }
        }}
      >
        <span>{item.name}</span>
        {hasChildren && (
          <button
            className="nav-sidebar__toggle"
            onClick={(e) => {
              e.preventDefault();
              setIsExpanded(!isExpanded);
            }}
            aria-label={`Toggle ${item.name} section`}
          >
            <ChevronDownIcon className="nav-sidebar__toggle-icon" />
          </button>
        )}
      </Link>

      <AnimatePresence initial={false}>
        {hasChildren && isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={NAVIGATION_ANIMATION}
            style={{ overflow: "hidden" }}
          >
            <ul className="nav-sidebar__sub-list">
              {item.children!.map((child) => (
                <ChildItem
                  key={child.slug}
                  child={child}
                  systemSlug={systemSlug}
                  parentSlug={item.slug}
                  sectionSlug={sectionSlug}
                  buildUrl={buildUrl}
                />
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
};

const SystemNavigation: React.FC<SystemNavigationProps> = ({
  navigation,
  systemSlug,
  buildUrl,
}) => {
  return (
    <nav className="nav-sidebar">
      <ul className="nav-sidebar__list">
        {navigation?.map((item, index) => (
          <NavigationItemComponent
            key={item.slug || index}
            systemSlug={systemSlug || ""}
            item={item}
            buildUrl={buildUrl}
          />
        ))}
      </ul>
    </nav>
  );
};

export default SystemNavigation;
