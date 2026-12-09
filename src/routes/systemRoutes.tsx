import { RouteObject } from "react-router-dom";

import SystemLayout from "../components/SystemLayout";
import System from "../pages/System";
import Systems from "../pages/Systems";
import Role from "../pages/Role/Role";
import Race from "../pages/Race/Race";
import Background from "../pages/Background/Background";
import Equipment from "../pages/Equipment/Equipment";
import Trait from "../pages/Trait";
import GameMasterRuleset from "../pages/GameMasterRuleset/GameMasterRuleset";
import WorldAndSettingRuleset from "../pages/WorldAndSettingRuleset/WorldAndSettingRuleset";

import { systemsLoader } from "../loaders/systemsLoader";
import Roles from "../pages/Roles";
import Races from "../pages/Races";

import { roleLoader } from "../loaders/roleLoader";
import { raceLoader } from "../loaders/raceLoader";
import { traitLoader } from "../loaders/traitLoader";
import { rolesLoader } from "../loaders/rolesLoader";
import { racesLoader } from "../loaders/racesLoader";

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
        element: <Background />,
      },
      {
        path: "equipment",
        element: <Equipment />,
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
