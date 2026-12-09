import NavMainItem from "../NavMainItem/NavMainItem";
import IconSystems from "../IconSystems/";
import IconAbout from "../IconAbout/";

import "./NavMain.scss";

const NavMain: React.FC = () => {
  return (
    <nav className="nav-main">
      <ul className="nav-main__list">
        <NavMainItem text="Systems" to="/systems" icon={IconSystems} />
        <NavMainItem text="About" to="/about" icon={IconAbout} />
      </ul>
    </nav>
  );
};

export default NavMain;
