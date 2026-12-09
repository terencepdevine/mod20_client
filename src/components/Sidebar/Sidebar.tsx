import RulesetNavigation from "./RulesetNavigation";
import SidebarNavigation from "./SidebarNavigation";
import "./Sidebar.scss";

const Sidebar: React.FC = () => {
  return (
    <div className="main__sidebar">
      <div className="main__sidebar-content">
        <RulesetNavigation />
        <SidebarNavigation />
      </div>
    </div>
  );
};

export default Sidebar;
