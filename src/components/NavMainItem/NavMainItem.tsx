import { NavLink, useLocation } from "react-router-dom";

import "./NavMainItem.scss";

type NavMainItemProps = {
  text: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NavMainItem: React.FC<NavMainItemProps> = ({ text, to, icon: Icon }) => {
  const location = useLocation();

  const isActive = () => {
    // Check if current path matches the main route
    if (location.pathname === to || location.pathname.startsWith(`${to}/`)) {
      return true;
    }

    // Special case: /systems should be active for /admin/systems routes
    if (to === "/systems" && location.pathname.startsWith("/admin/systems")) {
      return true;
    }

    return false;
  };

  return (
    <li className="nav-main__item">
      <NavLink
        to={to}
        className={({ isActive: routerIsActive }) =>
          `nav-main-link ${(routerIsActive || isActive()) ? "active" : ""}`
        }
      >
        <Icon className="nav-main-link__icon" />
        <span className="nav-main-link__text">{text}</span>
      </NavLink>
    </li>
  );
};

export default NavMainItem;
