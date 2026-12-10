import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { LinkProvider } from "@mds/ui";
import { ThemeProvider } from "./contexts/ThemeContext.tsx";
import RouterLink from "./components/RouterLink";
// MDS design tokens first, so the client's own styles can override them
import "@mds/ui/styles";
import "./index.scss";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      {/* @mds/ui links (Button href, AppHeader) navigate with React Router */}
      <LinkProvider component={RouterLink}>
        <App />
      </LinkProvider>
    </ThemeProvider>
  </StrictMode>,
);
