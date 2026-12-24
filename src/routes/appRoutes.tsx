import Home from "../pages/Home";
import About from "../pages/About";
import Account from "../pages/Account";
import CreateAccount from "../pages/CreateAccount";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import ResetPassword from "../pages/ResetPassword/ResetPassword";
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
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    // The link in password reset emails (the API's CLIENT_URL)
    path: "/reset-password/:token",
    element: <ResetPassword />,
  },
];

export default appRoutes;
