import { PowerGrantInput, PowerGrantType } from "@mod20/types";
import {
  EMPTY_SCALING_AMOUNT,
  FeatureUsesFormData,
  featureUsesToFormData,
  featureUsesToInput,
  ScalingAmountFormData,
  scalingAmountToFormData,
  scalingAmountToInput,
} from "./adminTypes";
import { newDraftKey } from "../utils/draftKey";
import { validateFeatureUses } from "../utils/featureUtils";
import { validateScalingAmount } from "../utils/scalingAmount";

// The API's limits (mod20_api utils/powerGrants.ts)
export const MAX_POWER_GRANTS = 5;
export const MAX_GRANTED_POWERS = 20;

/**
 * A power grant in a form. Fixed grants use powers (minLevel "" for none);
 * choices use count and the filter fields. hasCasting adds how the powers
 * are cast on their own: uses (null: unlimited), withoutResource and ability
 * ("" for the character's casting ability, "choice", or an ability id).
 * Every function here reads adminTypes values only when called (adminTypes
 * imports this module).
 */
export interface PowerGrantFormData {
  key: string;
  type: "fixed" | "choice";
  powerSystem: string;
  powers: Array<{ key: string; power: string; minLevel: string }>;
  count: ScalingAmountFormData;
  roles: string[];
  subroles: string[];
  categories: string[];
  tiers: string[];
  ritual: boolean;
  alwaysPrepared: boolean;
  hasCasting: boolean;
  uses: FeatureUsesFormData | null;
  withoutResource: boolean;
  ability: string;
}

export const newPowerGrant = (powerSystem: string): PowerGrantFormData => ({
  key: newDraftKey(),
  type: "fixed",
  powerSystem,
  powers: [],
  count: { ...EMPTY_SCALING_AMOUNT, type: "fixed", value: "1" },
  roles: [],
  subroles: [],
  categories: [],
  tiers: [],
  ritual: false,
  alwaysPrepared: true,
  hasCasting: false,
  uses: null,
  withoutResource: false,
  ability: "",
});

export const newGrantedPower = (power = "") => ({ key: newDraftKey(), power, minLevel: "" });

export const powerGrantToFormData = (grant: PowerGrantType): PowerGrantFormData => {
  const base = newPowerGrant(grant.powerSystem.id);
  const casting = grant.casting;
  const withCasting = {
    ...base,
    alwaysPrepared: grant.alwaysPrepared,
    hasCasting: !!casting,
    uses: casting?.uses ? featureUsesToFormData(casting.uses) : null,
    withoutResource: casting?.withoutResource ?? false,
    ability: casting?.ability === "choice" ? "choice" : (casting?.ability?.id ?? ""),
  };
  if (grant.type === "fixed") {
    return {
      ...withCasting,
      type: "fixed",
      powers: grant.powers.map((entry) => ({
        key: newDraftKey(),
        power: entry.power.id,
        minLevel: entry.minLevel === undefined ? "" : String(entry.minLevel),
      })),
    };
  }
  return {
    ...withCasting,
    type: "choice",
    count: scalingAmountToFormData(grant.count),
    roles: grant.filter.roles?.map((role) => role.id) ?? [],
    subroles: grant.filter.subroles?.map((subrole) => subrole.id) ?? [],
    categories: grant.filter.categories?.map((category) => category.id) ?? [],
    tiers: grant.filter.tiers?.map(String) ?? [],
    ritual: grant.filter.ritual === true,
  };
};

export const powerGrantToInput = (grant: PowerGrantFormData): PowerGrantInput => {
  const casting = grant.hasCasting
    ? {
        casting: {
          withoutResource: grant.withoutResource,
          ...(grant.uses && { uses: featureUsesToInput(grant.uses) }),
          ...(grant.ability && { ability: grant.ability }),
        },
      }
    : {};
  const shared = { powerSystem: grant.powerSystem, alwaysPrepared: grant.alwaysPrepared, ...casting };
  if (grant.type === "fixed") {
    return {
      type: "fixed",
      ...shared,
      powers: grant.powers.map((entry) => ({
        power: entry.power,
        ...(entry.minLevel.trim() && { minLevel: Number(entry.minLevel) }),
      })),
    };
  }
  return {
    type: "choice",
    ...shared,
    count: scalingAmountToInput(grant.count),
    filter: {
      ...(grant.roles.length && { roles: grant.roles }),
      ...(grant.subroles.length && { subroles: grant.subroles }),
      ...(grant.categories.length && { categories: grant.categories }),
      ...(grant.tiers.length && { tiers: grant.tiers.map(Number) }),
      ...(grant.ritual && { ritual: true }),
    },
  };
};

const isWhole = (text: string, min: number, max: number) => {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= min && value <= max;
};

/**
 * Form check matching the API's rules (parsePowerGrants). Returns true, or
 * the first problem.
 */
export const validatePowerGrants = (grants: PowerGrantFormData[], maxLevel: number): true | string => {
  if (grants.length > MAX_POWER_GRANTS) return `At most ${MAX_POWER_GRANTS} power grants`;
  for (const [index, grant] of grants.entries()) {
    const label = `Power grant ${index + 1}`;
    if (!grant.powerSystem) return `${label}: choose a power system`;
    if (grant.type === "fixed") {
      if (!grant.powers.length || grant.powers.length > MAX_GRANTED_POWERS) {
        return `${label}: choose 1 to ${MAX_GRANTED_POWERS} powers`;
      }
      if (grant.powers.some((entry) => !entry.power)) return `${label}: choose each power`;
      const ids = grant.powers.map((entry) => entry.power);
      if (new Set(ids).size !== ids.length) return `${label}: a power is listed twice`;
      if (grant.powers.some((entry) => entry.minLevel.trim() && !isWhole(entry.minLevel, 1, maxLevel))) {
        return `${label}: levels are whole numbers from 1 to ${maxLevel}`;
      }
    } else {
      const count = validateScalingAmount(grant.count, `${label}: how many`);
      if (count !== true) return count;
    }
    if (grant.hasCasting && grant.uses) {
      const uses = validateFeatureUses(grant.uses);
      if (uses !== true) return `${label}: ${uses}`;
    }
  }
  return true;
};
