import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";

interface SidebarNavigationItemProps {
  systemSlug: string;
  item: {
    name: string;
    slug: string;
    children?: {
      name: string;
      slug: string;
    }[];
  };
}

const SidebarNavigationItem = ({
  systemSlug,
  item,
}: SidebarNavigationItemProps) => {
  const { sectionSlug } = useParams();
  const location = useLocation();

  // Check if current URL matches this section
  const isCurrentSection = location.pathname.includes(`/${item.slug}/`);

  const [active, setActive] = useState<boolean>(isCurrentSection);

  // Update active state when route changes
  useEffect(() => {
    setActive(isCurrentSection);
  }, [isCurrentSection]);

  const handleToggle = () => {
    setActive((s) => !s);
  };

  const handleLinkClick = () => {
    if (!active && item.children && item.children.length > 0) {
      setActive(true);
    }
  };

  return (
    <li
      className={`nav-sidebar__item ${active ? "nav-sidebar__item--active" : ""}`}
    >
      <div className="nav-sidebar__link-wrapper">
        <Link
          to={`/systems/${systemSlug}/${item.slug}`}
          className="nav-sidebar__link"
          onClick={handleLinkClick}
        >
          {item.name}
        </Link>
        {item.children && item.children.length > 0 && (
          <button
            className="nav-sidebar__toggle"
            onClick={handleToggle}
            aria-label={`Toggle ${item.name} submenu`}
          >
            <ChevronDownIcon className="nav-sidebar__link-arrow" />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {item.children && active && (
          <motion.ul
            className="nav-sidebar__sub-list"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.12, ease: "easeInOut" }}
          >
            {item.children.map((child) => (
              <li
                key={child.slug}
                className={`nav-sidebar__sub-item ${sectionSlug === child.slug ? "nav-sidebar__sub-item--active" : ""}`}
              >
                <Link
                  to={`/systems/${systemSlug}/${item.slug}/${child.slug}`}
                  className={`nav-sidebar__sub-link`}
                >
                  {child.name}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
};

export default SidebarNavigationItem;
