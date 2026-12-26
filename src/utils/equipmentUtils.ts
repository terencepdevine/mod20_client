import { ArmorClass, ArmorRequirement, EquipmentKind, EquipmentListSummary, EquipmentType, WeaponKind } from "@mod20/types";

// The API's limits (mod20_api utils/equipmentInput.ts)
export const EQUIPMENT_NAME_MIN_LENGTH = 2;
export const EQUIPMENT_NAME_MAX_LENGTH = 60;
export const MAX_WEAPON_PROPERTIES = 10;
export const MAX_UTILIZE = 10;
export const UTILIZE_TEXT_MAX_LENGTH = 200;
export const MAX_CRAFT = 50;
export const MAX_PACK_CONTENTS = 50;
export const MAX_PACK_QUANTITY = 1000;

export const EQUIPMENT_KIND_LABELS: Record<EquipmentKind, string> = {
  weapon: "Weapon",
  armor: "Armor",
  tool: "Tool",
  gear: "Gear",
  pack: "Pack",
};

export const EQUIPMENT_KINDS = Object.keys(EQUIPMENT_KIND_LABELS) as EquipmentKind[];

export const EQUIPMENT_KIND_OPTIONS = EQUIPMENT_KINDS.map((kind) => ({
  value: kind,
  label: EQUIPMENT_KIND_LABELS[kind],
}));

export const isEquipmentKind = (value: unknown): value is EquipmentKind =>
  typeof value === "string" && (EQUIPMENT_KINDS as readonly string[]).includes(value);

export const WEAPON_KIND_OPTIONS: Array<{ value: WeaponKind; label: string }> = [
  { value: "melee", label: "Melee" },
  { value: "ranged", label: "Ranged" },
];

// NdM, and the flat damage some weapons deal (Blowgun: 1)
export const isDice = (value: string) => /^[1-9]\d{0,2}d[1-9]\d{0,2}$/i.test(value.trim());
export const isDamage = (value: string) => isDice(value) || /^[1-9]\d{0,2}$/.test(value.trim());

/**
 * Details a weapon property entry can carry: "Ammunition (Range 80/320;
 * Arrow)", "Thrown (Range 20/60)", "Versatile (1d10)"
 */
export type WeaponPropertyDetail = "range" | "versatileDice" | "ammunition";

// The details each 5e property takes, by the property's slug. Other
// properties take none.
const PROPERTY_DETAILS: Record<string, WeaponPropertyDetail[]> = {
  ammunition: ["range", "ammunition"],
  thrown: ["range"],
  versatile: ["versatileDice"],
};

/**
 * The details a property entry shows: those its property takes, plus any
 * the entry already has (so stored details are never hidden)
 */
export const propertyDetails = (
  propertySlug: string | undefined,
  filled: Partial<Record<WeaponPropertyDetail, boolean>>,
): WeaponPropertyDetail[] => {
  const takes = (propertySlug && PROPERTY_DETAILS[propertySlug]) || [];
  return (["range", "versatileDice", "ammunition"] as const).filter(
    (detail) => takes.includes(detail) || filled[detail],
  );
};

/**
 * An item's category, for weapons, armor and gear (tools and packs have none)
 */
export const equipmentCategory = (item: EquipmentType | EquipmentListSummary): { id: string; name: string } | undefined => {
  switch (item.type) {
    case "weapon":
      return item.weapon.category;
    case "armor":
      return item.armor.category;
    case "gear":
      return item.gear.category;
    default:
      return undefined;
  }
};

/** An item's category name (equipmentCategory) */
export const equipmentCategoryName = (item: EquipmentType | EquipmentListSummary): string | undefined =>
  equipmentCategory(item)?.name;

/** "2 lb", "0.25 kg" */
export const formatWeight = (weight: number, unitAbbreviation: string): string =>
  `${weight.toLocaleString()} ${unitAbbreviation}`;

/** True when the item's name contains the search text, ignoring case */
export const matchesSearch = (item: Pick<EquipmentType, "name">, search: string): boolean =>
  item.name.toLowerCase().includes(search.trim().toLowerCase());

/** "1d8 Piercing" */
export const formatDamage = (damage: { dice: string; damageType: { name: string } }): string =>
  `${damage.dice} ${damage.damageType.name}`;

// An ability by its abbreviation as armor words it ("Dex"), or its name
const abilityShort = (ability: { name: string; abbr?: string }): string =>
  ability.abbr ? ability.abbr.charAt(0).toUpperCase() + ability.abbr.slice(1).toLowerCase() : ability.name;

/**
 * Armor Class from the data: "11 + Dex modifier", "14 + Dex modifier
 * (max 2)", "18", or "+2" for a shield
 */
export const formatArmorClass = (armorClass: ArmorClass<{ name: string; abbr?: string }>): string => {
  if (armorClass.isBonus) return `+${armorClass.base}`;
  if (!armorClass.ability) return String(armorClass.base);
  const { ability, max } = armorClass.ability;
  return `${armorClass.base} + ${abilityShort(ability)} modifier${max !== undefined ? ` (max ${max})` : ""}`;
};

/** An armor's requirement: "Str 15", or "—" for none */
export const formatArmorRequirement = (requirement?: ArmorRequirement<{ name: string; abbr?: string }>): string =>
  requirement ? `${abilityShort(requirement.ability)} ${requirement.score}` : "—";

/**
 * A property's details as 5e writes them after its name: "Range 80/320 ft;
 * Arrows" for Ammunition, "1d10" for Versatile; "" when it has none
 */
export const formatPropertyDetails = (
  entry: {
    range?: { normal: number; long: number };
    versatileDice?: string;
    ammunition?: { name: string };
  },
  distanceUnit: string,
): string =>
  [
    entry.range && `Range ${entry.range.normal}/${entry.range.long} ${distanceUnit}`,
    entry.versatileDice,
    entry.ammunition?.name,
  ]
    .filter(Boolean)
    .join("; ");

/** Section titles for each type's items */
export const EQUIPMENT_KIND_PLURALS: Record<EquipmentKind, string> = {
  weapon: "Weapons",
  armor: "Armor",
  tool: "Tools",
  gear: "Gear",
  pack: "Packs",
};
