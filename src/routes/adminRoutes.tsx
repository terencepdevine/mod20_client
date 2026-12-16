import { RouteObject } from "react-router-dom";

import AdminSystems from "../pages/admin/AdminSystems";
import AdminSystem from "../pages/admin/AdminSystem";
import AdminSystemNewSimple from "../pages/admin/AdminSystemNewSimple";
import AdminSystemList from "../pages/admin/AdminSystemList";
import AdminAbilities from "../pages/admin/AdminAbilities";
import AdminSkills from "../pages/admin/AdminSkills";
import AdminTracks from "../pages/admin/AdminTracks";
import AdminTrack from "../pages/admin/AdminTrack";
import AdminTrackNew from "../pages/admin/AdminTrackNew";
import AdminRoles from "../pages/admin/AdminRoles";
import AdminRole from "../pages/admin/AdminRole";
import AdminRoleNew from "../pages/admin/AdminRoleNew";
import AdminRaces from "../pages/admin/AdminRaces";
import AdminRace from "../pages/admin/AdminRace";
import AdminRaceNew from "../pages/admin/AdminRaceNew";
import AdminTraits from "../pages/admin/AdminTraits";
import AdminTrait from "../pages/admin/AdminTrait";
import AdminTraitNew from "../pages/admin/AdminTraitNew";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminUserNew from "../pages/admin/AdminUserNew";
import AdminLogin from "../pages/admin/AdminLogin";
import { systemLoader } from "../loaders/systemLoader";
import { roleLoader } from "../loaders/roleLoader";
import { raceLoader } from "../loaders/raceLoader";
import { traitLoader } from "../loaders/traitLoader";
import AdminLayout from "../components/AdminLayout/AdminLayout";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

const adminRoutes: RouteObject[] = [
  {
    path: "/admin",
    element: <AdminLogin />,
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "systems",
        element: <AdminSystems />,
      },
      {
        path: "systems/new",
        element: <AdminSystemNewSimple />,
      },
      {
        path: "systems/:systemSlug",
        element: <AdminSystem />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/abilities",
        element: <AdminAbilities />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/skills",
        element: <AdminSkills />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/tracks",
        element: <AdminTracks />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/tracks/new",
        element: <AdminTrackNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/tracks/:trackSlug",
        element: <AdminTrack />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/lists/:kind",
        element: <AdminSystemList />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/roles",
        element: <AdminRoles />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/roles/new",
        element: <AdminRoleNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/roles/:sectionSlug",
        element: <AdminRole />,
        loader: roleLoader,
      },
      {
        path: "systems/:systemSlug/races",
        element: <AdminRaces />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/races/new",
        element: <AdminRaceNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/races/:sectionSlug",
        element: <AdminRace />,
        loader: raceLoader,
      },
      {
        path: "systems/:systemSlug/traits",
        element: <AdminTraits />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/traits/new",
        element: <AdminTraitNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/traits/:sectionSlug",
        element: <AdminTrait />,
        loader: traitLoader,
      },
      {
        path: "users",
        element: <AdminUsers />,
      },
      {
        path: "users/new",
        element: <AdminUserNew />,
      },
    ],
  },
];

export default adminRoutes;
