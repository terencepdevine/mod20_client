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
import AdminSubrole from "../pages/admin/AdminSubrole";
import AdminSubroleNew from "../pages/admin/AdminSubroleNew";
import AdminRaces from "../pages/admin/AdminRaces";
import AdminRace from "../pages/admin/AdminRace";
import AdminRaceNew from "../pages/admin/AdminRaceNew";
import AdminTraits from "../pages/admin/AdminTraits";
import AdminTrait from "../pages/admin/AdminTrait";
import AdminTraitNew from "../pages/admin/AdminTraitNew";
import AdminEquipmentList from "../pages/admin/AdminEquipmentList";
import AdminEquipment from "../pages/admin/AdminEquipment";
import AdminEquipmentNew from "../pages/admin/AdminEquipmentNew";
import AdminFeats from "../pages/admin/AdminFeats";
import AdminFeat from "../pages/admin/AdminFeat";
import AdminFeatNew from "../pages/admin/AdminFeatNew";
import AdminBackgrounds from "../pages/admin/AdminBackgrounds";
import AdminBackground from "../pages/admin/AdminBackground";
import AdminBackgroundNew from "../pages/admin/AdminBackgroundNew";
import AdminPowerSystems from "../pages/admin/AdminPowerSystems";
import AdminPowerSystem from "../pages/admin/AdminPowerSystem";
import AdminPowerSystemNew from "../pages/admin/AdminPowerSystemNew";
import AdminPowers from "../pages/admin/AdminPowers";
import AdminPower from "../pages/admin/AdminPower";
import AdminPowerNew from "../pages/admin/AdminPowerNew";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminUserNew from "../pages/admin/AdminUserNew";
import AdminLogin from "../pages/admin/AdminLogin";
import { systemLoader } from "../loaders/systemLoader";
import { roleLoader } from "../loaders/roleLoader";
import { subroleLoader } from "../loaders/subroleLoader";
import { raceLoader } from "../loaders/raceLoader";
import { traitLoader } from "../loaders/traitLoader";
import { equipmentListLoader, equipmentLoader } from "../loaders/equipmentLoader";
import { featLoader, featsLoader } from "../loaders/featLoader";
import { backgroundLoader, backgroundsLoader } from "../loaders/backgroundLoader";
import { powerSystemLoader, powerSystemsLoader } from "../loaders/powerSystemLoader";
import { powerLoader, powersLoader } from "../loaders/powerLoader";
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
        path: "systems/:systemSlug/roles/:sectionSlug/subroles/new",
        element: <AdminSubroleNew />,
        loader: roleLoader,
      },
      {
        path: "systems/:systemSlug/roles/:sectionSlug/subroles/:subroleSlug",
        element: <AdminSubrole />,
        loader: subroleLoader,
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
        path: "systems/:systemSlug/equipment",
        element: <AdminEquipmentList />,
        loader: equipmentListLoader,
      },
      {
        path: "systems/:systemSlug/equipment/new",
        element: <AdminEquipmentNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/equipment/:equipmentSlug",
        element: <AdminEquipment />,
        loader: equipmentLoader,
      },
      {
        path: "systems/:systemSlug/feats",
        element: <AdminFeats />,
        loader: featsLoader,
      },
      {
        path: "systems/:systemSlug/feats/new",
        element: <AdminFeatNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/feats/:featSlug",
        element: <AdminFeat />,
        loader: featLoader,
      },
      {
        path: "systems/:systemSlug/backgrounds",
        element: <AdminBackgrounds />,
        loader: backgroundsLoader,
      },
      {
        path: "systems/:systemSlug/backgrounds/new",
        element: <AdminBackgroundNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/backgrounds/:backgroundSlug",
        element: <AdminBackground />,
        loader: backgroundLoader,
      },
      {
        path: "systems/:systemSlug/power-systems",
        element: <AdminPowerSystems />,
        loader: powerSystemsLoader,
      },
      {
        path: "systems/:systemSlug/power-systems/new",
        element: <AdminPowerSystemNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/power-systems/:powerSystemSlug",
        element: <AdminPowerSystem />,
        loader: powerSystemLoader,
      },
      {
        path: "systems/:systemSlug/powers",
        element: <AdminPowers />,
        loader: powersLoader,
      },
      {
        path: "systems/:systemSlug/powers/new",
        element: <AdminPowerNew />,
        loader: systemLoader,
      },
      {
        path: "systems/:systemSlug/powers/:powerSlug",
        element: <AdminPower />,
        loader: powerLoader,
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
