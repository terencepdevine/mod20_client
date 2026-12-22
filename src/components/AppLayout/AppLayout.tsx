import { Outlet } from "react-router-dom";
import Header from "../Header/Header";
import ScrollToHashElement from "../../utils/ScrollToHashElement";
import "./AppLayout.scss";

const AppLayout: React.FC = () => {
  return (
    <>
      <ScrollToHashElement />
      <div className="app-layout">
        <Header />
        <div className="main-content-wrapper">
          <div className="main-content">
            <Outlet />
          </div>
        </div>
      </div>
    </>
  );
};

export default AppLayout;
