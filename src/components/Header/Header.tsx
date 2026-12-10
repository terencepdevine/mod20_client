import { useLocation, useNavigate } from "react-router-dom";
import {
  AppHeader,
  AppHeaderItem,
  AppHeaderLogo,
  AppHeaderMenuItem,
  AppHeaderUser,
  iconAccount,
  iconBook,
  iconInfo,
  iconLogout,
  iconSocial,
} from "@mds/ui";
import { useAuth } from "../../contexts/AuthContext";
import profileImg from "../../assets/profile-img.png";

// A section is active on its own page and anything below it
const isInSection = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);

const Header: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <AppHeader
      logo={<AppHeaderLogo href="/" />}
      secondary={
        <>
          <AppHeaderItem href="/about" icon={iconSocial} label="Social" />
          <AppHeaderUser src={profileImg}>
            <AppHeaderMenuItem href="/account" icon={iconAccount}>
              Account
            </AppHeaderMenuItem>
            <AppHeaderMenuItem icon={iconLogout} onClick={handleLogout}>
              Logout
            </AppHeaderMenuItem>
          </AppHeaderUser>
        </>
      }
    >
      <AppHeaderItem
        href="/systems"
        icon={iconBook}
        label="Systems"
        active={
          isInSection(pathname, "/systems") ||
          isInSection(pathname, "/admin/systems")
        }
      />
      <AppHeaderItem
        href="/about"
        icon={iconInfo}
        label="About"
        active={isInSection(pathname, "/about")}
      />
    </AppHeader>
  );
};

export default Header;
