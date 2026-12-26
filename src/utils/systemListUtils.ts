import { SystemListKind, SystemListLinkField } from "@mod20/types";

interface SystemListLinkMeta {
  field: SystemListLinkField; // Where items store the linked id
  kind: SystemListKind; // The list the linked item comes from
  label: string; // For the select, e.g. "Category"
  noneLabel: string; // The select's empty option, e.g. "No category"
}

interface SystemListMeta {
  label: string; // Plural, e.g. "Damage Types"
  singular: string; // e.g. "damage type"
  description: string;
  // Lists that can mark one item as the default (the API's
  // SYSTEM_LIST_KINDS_WITH_DEFAULT) describe what the default means
  defaultLabel?: string;
  // Lists whose items can link to an item of another list (the API's
  // SYSTEM_LIST_LINKS): a tool's group, a weapon proficiency's category
  link?: SystemListLinkMeta;
  // Lists whose items say what they measure (the API's
  // SYSTEM_LIST_KINDS_WITH_TIME_KIND): time units
  hasTimeKind?: boolean;
  // Lists whose items list the measurements an area of them has (the API's
  // SYSTEM_LIST_KINDS_WITH_MEASUREMENTS): area shapes
  hasMeasurements?: boolean;
  // Lists whose items can give a space and a carrying capacity multiplier
  // (the API's SYSTEM_LIST_KINDS_WITH_SPACE): sizes
  hasSpace?: boolean;
}

/**
 * Display metadata for every list kind. Keyed by every SystemListKind, so the
 * compiler flags a kind added to @mod20/types without an entry here.
 */
export const SYSTEM_LIST_META: Record<SystemListKind, SystemListMeta> = {
  "creature-types": {
    label: "Creature Types",
    singular: "creature type",
    description:
      "The broad categories creatures in this system belong to. The default is the creature type new races get; with no default, each race must pick one.",
    defaultLabel: "Default: new races get this creature type (Humanoid in 5e)",
  },
  sizes: {
    label: "Sizes",
    singular: "size",
    description:
      "Size categories, from smallest to largest, with the space each occupies and its carrying capacity multiplier. Both are optional.",
    hasSpace: true,
  },
  "movement-types": {
    label: "Movement Types",
    singular: "movement type",
    description: "The ways creatures can move, each with its own speed.",
    defaultLabel: 'Default: shown simply as "Speed" (Walk in 5e)',
  },
  "sense-types": {
    label: "Sense Types",
    singular: "sense type",
    description: "Special senses creatures can have, usually with a range.",
  },
  "damage-types": {
    label: "Damage Types",
    singular: "damage type",
    description: "The kinds of damage attacks, spells and hazards can deal.",
  },
  conditions: {
    label: "Conditions",
    singular: "condition",
    description:
      "States that change what a creature can do, such as Charmed or Prone, with their rules.",
  },
  "weapon-categories": {
    label: "Weapon Categories",
    singular: "weapon category",
    description:
      "The categories every weapon belongs to, such as Simple and Martial.",
  },
  "weapon-properties": {
    label: "Weapon Properties",
    singular: "weapon property",
    description:
      "Properties weapons can have, such as Finesse or Thrown, with their rules.",
  },
  "mastery-properties": {
    label: "Mastery Properties",
    singular: "mastery property",
    description:
      "Weapon masteries, such as Cleave or Topple, that characters can unlock, with their rules.",
  },
  "weapon-proficiencies": {
    label: "Weapon Proficiencies",
    singular: "weapon proficiency",
    description:
      "Weapon categories or specific weapons characters can be proficient with. A proficiency with a category covers every weapon in it.",
    link: {
      field: "weaponCategory",
      kind: "weapon-categories",
      label: "Weapon Category",
      noneLabel: "No category",
    },
  },
  "armor-categories": {
    label: "Armor Categories",
    singular: "armor category",
    description:
      "The categories every armor belongs to, such as Light Armor or Shield, with their rules.",
  },
  "armor-proficiencies": {
    label: "Armor Proficiencies",
    singular: "armor proficiency",
    description:
      "Kinds of armor characters can be trained to wear. A proficiency with a category covers every armor in it.",
    link: {
      field: "armorCategory",
      kind: "armor-categories",
      label: "Armor Category",
      noneLabel: "No category",
    },
  },
  "tool-groups": {
    label: "Tool Groups",
    singular: "tool group",
    description:
      "Kinds of tools, such as Musical Instruments. Proficiency choices can offer any tool of a group.",
  },
  "tool-proficiencies": {
    label: "Tool Proficiencies",
    singular: "tool proficiency",
    description: "Tools, kits and instruments characters can be proficient with.",
    link: {
      field: "group",
      kind: "tool-groups",
      label: "Group",
      noneLabel: "No group",
    },
  },
  "gear-categories": {
    label: "Gear Categories",
    singular: "gear category",
    description:
      "The kinds of adventuring gear, such as Ammunition or Holy Symbol.",
  },
  "feat-categories": {
    label: "Feat Categories",
    singular: "feat category",
    description:
      "The categories feats belong to, such as Origin or General, with when a character can take them.",
  },
  "language-categories": {
    label: "Language Categories",
    singular: "language category",
    description:
      "How common languages are, such as Standard or Rare. Language choices can offer a category: \"Choose 2 Standard languages\".",
  },
  "time-units": {
    label: "Time Units",
    singular: "time unit",
    description:
      "What casting times and durations are measured in: action types (Action, Bonus Action), reactions, and lengths of time (Minute, Hour). Durations use lengths.",
    hasTimeKind: true,
  },
  "area-shapes": {
    label: "Area Shapes",
    singular: "area shape",
    description:
      "The shapes of a power's area of effect, such as Cone, Line or Sphere, and what each measures (a Cylinder's radius and height). A measurement a power uses can't be removed.",
    hasMeasurements: true,
  },
  recharges: {
    label: "Recharges",
    singular: "recharge",
    description:
      "What restores uses: of features and traits, granted powers and resource tables, and when casters change their prepared powers. Rename them or add your own (Dawn, Scene). A recharge in use can't be removed.",
  },
};

export const SYSTEM_LIST_KINDS = Object.keys(SYSTEM_LIST_META) as SystemListKind[];

export const isSystemListKind = (value: unknown): value is SystemListKind =>
  typeof value === "string" &&
  (SYSTEM_LIST_KINDS as readonly string[]).includes(value);
