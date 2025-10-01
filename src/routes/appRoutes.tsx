import Home from "../pages/Home";
import About from "../pages/About";
import Account from "../pages/Account";
import CreateAccount from "../pages/CreateAccount";
import { RouteObject } from "react-router-dom";

const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/about",
    element: <About />,
  },
  {
    path: "/account",
    element: <Account />,
  },
  {
    path: "/create-account",
    element: <CreateAccount />,
  },
];

export default appRoutes;
