import { useContext, Context } from "react";

import { RaceContext } from "../provider/RaceProvider";
import { RoleContext } from "../provider/RoleProvider";
import { SubroleContext } from "../provider/SubroleProvider";
import { EquipmentContext } from "../provider/EquipmentProvider";
import { FeatContext } from "../provider/FeatProvider";
import { BackgroundContext } from "../provider/BackgroundProvider";
import { PowerSystemContext } from "../provider/PowerSystemProvider";
import { PowerContext } from "../provider/PowerProvider";
import { TraitContext } from "../provider/TraitProvider";
import { SystemContext } from "../provider/SystemProvider";
import { SystemNavigationContext } from "../provider/SystemNavigationProvider";

export function useProvider<T>(
  context: Context<T | undefined>,
  name: string,
): T {
  const value = useContext(context);
  if (!value) {
    throw new Error(`use${name} must be used within a ${name}Provider`);
  }
  return value;
}

export const useRace = () => useProvider(RaceContext, "Race");
export const useRole = () => useProvider(RoleContext, "Role");
export const useSubrole = () => useProvider(SubroleContext, "Subrole");
export const useEquipment = () => useProvider(EquipmentContext, "Equipment");
export const useFeat = () => useProvider(FeatContext, "Feat");
export const useBackground = () => useProvider(BackgroundContext, "Background");
export const usePowerSystem = () => useProvider(PowerSystemContext, "PowerSystem");
export const usePower = () => useProvider(PowerContext, "Power");
export const useTrait = () => useProvider(TraitContext, "Trait");

export const useSystem = () => useProvider(SystemContext, "System");
export const useSystemNavigation = () =>
  useProvider(SystemNavigationContext, "SystemNavigation");
