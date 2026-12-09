import { Outlet, useParams } from "react-router-dom";
import { SystemNavigationProvider } from "../../provider/SystemNavigationProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import Sidebar from "../Sidebar/Sidebar";
import MainContentHeader from "../MainContentHeader";
import "./SystemLayout.scss";

const SystemLayout: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) {
    return <h1>Error: Missing system Slug</h1>;
  }

  return (
    <SystemProvider systemSlug={systemSlug}>
      <div className="system-layout">
        <MainContentHeader />
        <div className="system-layout__main">
          <SystemNavigationProvider systemSlug={systemSlug}>
            <Sidebar />
            <Outlet />
          </SystemNavigationProvider>
        </div>
      </div>
    </SystemProvider>
  );
};

export default SystemLayout;
