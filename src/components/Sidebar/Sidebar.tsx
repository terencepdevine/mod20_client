import { ArrowDownTrayIcon } from "@heroicons/react/20/solid";
import { useSystemNavigation } from "../../hooks/useProvider";
import SidebarNavigation from "./SidebarNavigation";
import "./Sidebar.scss";

const Sidebar: React.FC = () => {
  const { data } = useSystemNavigation();

  return (
    <aside className="main__sidebar">
      <div className="main__sidebar-top">
        <h1>Sidebar Top</h1>
      </div>
      <div className="main__sidebar-content">
        <SidebarNavigation />
      </div>
      <div className="main__sidebar-bottom">
        <button className="sidebar-downloads">
          <div className="sidebar-downloads__content">
            <span className="sidebar-downloads__subheading">
              {data?.system || "System"}
            </span>
            <h4 className="sidebar-downloads__heading">Downloads</h4>
          </div>
          <ArrowDownTrayIcon className="sidebar-downloads__icon" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
