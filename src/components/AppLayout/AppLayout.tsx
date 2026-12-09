import { Outlet, useParams } from "react-router-dom";
import { useEffect } from "react";
import Header from "../Header/Header";
import MainContentHeader from "../MainContentHeader";
import { useTheme } from "../../contexts/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import { getSystem } from "../../services/apiSystem";
import ScrollToHashElement from "../../utils/ScrollToHashElement";
import "./AppLayout.scss";

const AppLayout: React.FC = () => {
  const { systemSlug } = useParams();
  const { setHeaderFontFamily, setBodyFontFamily, isPreviewMode } = useTheme();

  // Fetch system data when systemSlug is available
  const { data: system } = useQuery({
    queryKey: ["system", systemSlug],
    queryFn: () => getSystem(systemSlug!),
    enabled: !!systemSlug,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update font families when system data changes (but not during preview mode)
  useEffect(() => {
    if (!isPreviewMode) {
      if (system?.headerFontFamily) {
        setHeaderFontFamily(system.headerFontFamily as any);
      } else if (systemSlug && !system?.headerFontFamily) {
        // Reset to default if system exists but has no header font family
        setHeaderFontFamily("rubik");
      }

      if (system?.bodyFontFamily) {
        setBodyFontFamily(system.bodyFontFamily as any);
      } else if (systemSlug && !system?.bodyFontFamily) {
        // Reset to default if system exists but has no body font family
        setBodyFontFamily("nunito-sans");
      }
    }
  }, [
    system,
    systemSlug,
    setHeaderFontFamily,
    setBodyFontFamily,
    isPreviewMode,
  ]);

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
