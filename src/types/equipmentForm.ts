import {
  AbilityType,
  EquipmentInput,
  EquipmentKind,
  EquipmentType,
  SystemType,
  WeaponKind,
} from "@mod20/types";
import { propertyDetails, WeaponPropertyDetail } from "../utils/equipmentUtils";

/**
 * One weapon property row. Numbers are kept as the inputs' text; "" is unset.
 */
export interface WeaponPropertyFormData {
  property: string; // weapon-properties item id
  rangeNormal: string;
  rangeLong: string;
  versatileDice: string;
  ammunition: string; // Gear item id, or ""
}

export interface UtilizeFormData {
  text: string;
  dc: string;
}

export interface PackEntryFormData {
  item: string; // Item id
  quantity: string;
}

/**
 * The equipment form. Every type's section has values, so switching type on
 * a new item keeps what was typed; only the chosen type's are sent.
 */
export interface EquipmentFormData {
  name: string;
  type: EquipmentKind;
  description: string;
  costAmount: string;
  costCurrency: string; // SystemCurrency id
  weight: string;
  weapon: {
    category: string;
    kind: WeaponKind;
    damageDice: string;
    damageType: string;
    properties: WeaponPropertyFormData[];
    mastery: string; // "" for none
  };
  armor: {
    category: string;
    base: string;
    ability: string; // The ability whose modifier adds, "" for none
    abilityMax: string; // "" for no maximum
    isBonus: boolean;
    requirementAbility: string; // "" for no requirement
    requirementScore: string;
    disadvantageSkill: string; // "" for none
  };
  tool: {
    proficiency: string;
    ability: string;
    utilize: UtilizeFormData[];
    craft: string[]; // Item ids
  };
  gear: { category: string };
  pack: { contents: PackEntryFormData[] };
}

const text = (value: number | undefined) => (value === undefined ? "" : String(value));

export const emptyWeaponProperty = (): WeaponPropertyFormData => ({
  property: "",
  rangeNormal: "",
  rangeLong: "",
  versatileDice: "",
  ammunition: "",
});

/**
 * Form values for an item, or a new one (a weapon, priced in the system's
 * display currency)
 */
/**
 * The form for an item, or a new one. New armor adds the system's Dexterity
 * when it has an ability of that name (5e body armor); otherwise none.
 */
export const createEquipmentFormData = (
  item: EquipmentType | undefined,
  displayCurrency: SystemType["gameplay"]["displayCurrency"],
  abilities: Pick<AbilityType, "id" | "name">[],
): EquipmentFormData => {
  const data: EquipmentFormData = {
    name: item?.name ?? "",
    type: item?.type ?? "weapon",
    description: item?.description ?? "",
    costAmount: text(item?.cost?.amount),
    costCurrency: item?.cost?.currency ?? displayCurrency,
    weight: text(item?.weight),
    weapon: { category: "", kind: "melee", damageDice: "", damageType: "", properties: [], mastery: "" },
    armor: {
      category: "",
      base: "",
      ability: abilities.find((ability) => ability.name.toLowerCase() === "dexterity")?.id ?? "",
      abilityMax: "",
      isBonus: false,
      requirementAbility: "",
      requirementScore: "",
      disadvantageSkill: "",
    },
    tool: { proficiency: "", ability: "", utilize: [], craft: [] },
    gear: { category: "" },
    pack: { contents: [] },
  };

  switch (item?.type) {
    case "weapon": {
      const { weapon } = item;
      data.weapon = {
        category: weapon.category.id,
        kind: weapon.kind,
        damageDice: weapon.damage.dice,
        damageType: weapon.damage.damageType.id,
        properties: weapon.properties.map((entry) => ({
          property: entry.property.id,
          rangeNormal: text(entry.range?.normal),
          rangeLong: text(entry.range?.long),
          versatileDice: entry.versatileDice ?? "",
          ammunition: entry.ammunition?.id ?? "",
        })),
        mastery: weapon.mastery?.id ?? "",
      };
      break;
    }
    case "armor": {
      const { armor } = item;
      data.armor = {
        category: armor.category.id,
        base: String(armor.armorClass.base),
        ability: armor.armorClass.ability?.ability.id ?? "",
        abilityMax: text(armor.armorClass.ability?.max),
        isBonus: armor.armorClass.isBonus,
        requirementAbility: armor.requirement?.ability.id ?? "",
        requirementScore: text(armor.requirement?.score),
        disadvantageSkill: armor.disadvantageSkill?.id ?? "",
      };
      break;
    }
    case "tool": {
      const { tool } = item;
      data.tool = {
        proficiency: tool.proficiency.id,
        ability: tool.ability.id,
        utilize: tool.utilize.map((entry) => ({ text: entry.text, dc: text(entry.dc) })),
        craft: tool.craft.map((craft) => craft.id),
      };
      break;
    }
    case "gear":
      data.gear = { category: item.gear.category.id };
      break;
    case "pack":
      data.pack = {
        contents: item.pack.contents.map((entry) => ({
          item: entry.item.id,
          quantity: String(entry.quantity),
        })),
      };
      break;
  }

  return data;
};

/** The details a property row shows (and sends), given its property's slug */
export const weaponPropertyRowDetails = (
  entry: WeaponPropertyFormData,
  propertySlug: string | undefined,
): WeaponPropertyDetail[] =>
  propertyDetails(propertySlug, {
    range: entry.rangeNormal.trim() !== "" || entry.rangeLong.trim() !== "",
    versatileDice: entry.versatileDice.trim() !== "",
    ammunition: entry.ammunition !== "",
  });

const toInputDetails = (
  data: EquipmentFormData,
  propertySlug: (propertyId: string) => string | undefined,
): Pick<EquipmentInput, EquipmentKind> => {
  switch (data.type) {
    case "weapon": {
      const { weapon } = data;
      return {
        weapon: {
          category: weapon.category,
          kind: weapon.kind,
          damage: { dice: weapon.damageDice.trim(), damageType: weapon.damageType },
          properties: weapon.properties.map((entry) => {
            // Only the details the row shows, and only when filled
            const details = weaponPropertyRowDetails(entry, propertySlug(entry.property));
            const hasRange = details.includes("range") && entry.rangeNormal.trim() !== "";
            return {
              property: entry.property,
              ...(hasRange && {
                range: { normal: Number(entry.rangeNormal), long: Number(entry.rangeLong) },
              }),
              ...(details.includes("versatileDice") &&
                entry.versatileDice.trim() && { versatileDice: entry.versatileDice.trim() }),
              ...(details.includes("ammunition") &&
                entry.ammunition && { ammunition: entry.ammunition }),
            };
          }),
          ...(weapon.mastery && { mastery: weapon.mastery }),
        },
      };
    }
    case "armor": {
      const { armor } = data;
      // A bonus (shield) adds no ability; a maximum only with an ability
      const ability = !armor.isBonus && armor.ability;
      return {
        armor: {
          category: armor.category,
          armorClass: {
            base: Number(armor.base),
            ...(ability && {
              ability: { ability, ...(armor.abilityMax.trim() && { max: Number(armor.abilityMax) }) },
            }),
            isBonus: armor.isBonus,
          },
          ...(armor.requirementAbility && {
            requirement: { ability: armor.requirementAbility, score: Number(armor.requirementScore) },
          }),
          ...(armor.disadvantageSkill && { disadvantageSkill: armor.disadvantageSkill }),
        },
      };
    }
    case "tool": {
      const { tool } = data;
      return {
        tool: {
          proficiency: tool.proficiency,
          ability: tool.ability,
          utilize: tool.utilize.map((entry) => ({
            text: entry.text.trim(),
            ...(entry.dc.trim() && { dc: Number(entry.dc) }),
          })),
          craft: tool.craft,
        },
      };
    }
    case "gear":
      return { gear: { category: data.gear.category } };
    case "pack":
      return {
        pack: {
          contents: data.pack.contents.map((entry) => ({
            item: entry.item,
            quantity: Number(entry.quantity),
          })),
        },
      };
  }
};

/**
 * The request for the form: shared fields plus the chosen type's details.
 * An empty cost or weight is cleared (null). The type is only sent on create
 * (it can't change).
 */
export const equipmentFormToInput = (
  data: EquipmentFormData,
  { isNew, propertySlug }: { isNew: boolean; propertySlug: (propertyId: string) => string | undefined },
): EquipmentInput => ({
  name: data.name.trim(),
  ...(isNew && { type: data.type }),
  description: data.description,
  cost: data.costAmount.trim()
    ? { amount: Number(data.costAmount), currency: data.costCurrency }
    : null,
  weight: data.weight.trim() ? Number(data.weight) : null,
  ...toInputDetails(data, propertySlug),
});
