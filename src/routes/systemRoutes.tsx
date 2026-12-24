import { RouteObject } from "react-router-dom";

import SystemLayout from "../components/SystemLayout";
import System from "../pages/System";
import Systems from "../pages/Systems";
import Role from "../pages/Role/Role";
import Subrole from "../pages/Subrole/Subrole";
import Race from "../pages/Race/Race";
import Backgrounds from "../pages/Backgrounds/Backgrounds";
import Background from "../pages/Background/Background";
import PowerSystem from "../pages/PowerSystem/PowerSystem";
import Powers from "../pages/Powers/Powers";
import Power from "../pages/Power/Power";
import Equipment from "../pages/Equipment/Equipment";
import EquipmentItem from "../pages/Equipment/EquipmentItem";
import Feats from "../pages/Feats/Feats";
import Feat from "../pages/Feat/Feat";
import Trait from "../pages/Trait";
import GameMasterRuleset from "../pages/GameMasterRuleset/GameMasterRuleset";
import WorldAndSettingRuleset from "../pages/WorldAndSettingRuleset/WorldAndSettingRuleset";

import { systemsLoader } from "../loaders/systemsLoader";
import Roles from "../pages/Roles";
import Races from "../pages/Races";

import { roleLoader } from "../loaders/roleLoader";
import { subroleLoader } from "../loaders/subroleLoader";
import { raceLoader } from "../loaders/raceLoader";
import { traitLoader } from "../loaders/traitLoader";
import { rolesLoader } from "../loaders/rolesLoader";
import { racesLoader } from "../loaders/racesLoader";
import { equipmentListLoader, equipmentLoader } from "../loaders/equipmentLoader";
import { featLoader, featsLoader } from "../loaders/featLoader";
import { backgroundLoader, backgroundsLoader } from "../loaders/backgroundLoader";
import { powerSystemLoader } from "../loaders/powerSystemLoader";
import { powerLoader } from "../loaders/powerLoader";

const systemRoutes: RouteObject[] = [
  {
    path: "/systems",
    element: <Systems />,
    loader: systemsLoader,
  },
  {
    path: "/systems/:systemSlug",
    element: <SystemLayout />,
    // loader: systemNavigationLoader,
    children: [
      {
        path: "",
        element: <System />,
        // loader: systemLoader,
      },
      {
        path: "game-master-ruleset",
        element: <GameMasterRuleset />,
      },
      {
        path: "world-and-setting-ruleset",
        element: <WorldAndSettingRuleset />,
      },
      {
        path: "roles",
        element: <Roles />,
        loader: rolesLoader,
      },
      {
        path: "roles/:sectionSlug",
        element: <Role />,
        loader: roleLoader,
      },
      {
        path: "roles/:sectionSlug/subroles/:subroleSlug",
        element: <Subrole />,
        loader: subroleLoader,
      },
      {
        path: "races",
        element: <Races />,
        loader: racesLoader,
      },
      {
        path: "races/:sectionSlug",
        element: <Race />,
        loader: raceLoader,
      },
      {
        path: "backgrounds",
        element: <Backgrounds />,
        loader: backgroundsLoader,
      },
      {
        path: "backgrounds/:backgroundSlug",
        element: <Background />,
        loader: backgroundLoader,
      },
      {
        path: "power-systems/:powerSystemSlug",
        element: <PowerSystem />,
        loader: powerSystemLoader,
      },
      {
        path: "powers/:powerSystemSlug",
        element: <Powers />,
        loader: powerSystemLoader,
      },
      {
        path: "powers/:powerSystemSlug/:powerSlug",
        element: <Power />,
        loader: powerLoader,
      },
      {
        path: "equipment",
        element: <Equipment />,
        loader: equipmentListLoader,
      },
      {
        path: "equipment/:equipmentSlug",
        element: <EquipmentItem />,
        loader: equipmentLoader,
      },
      {
        path: "feats",
        element: <Feats />,
        loader: featsLoader,
      },
      {
        path: "feats/:featSlug",
        element: <Feat />,
        loader: featLoader,
      },
      {
        path: "traits/:sectionSlug",
        element: <Trait />,
        loader: traitLoader,
      },
    ],
  },
];

export default systemRoutes;
