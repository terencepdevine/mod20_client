import { SystemListKind } from "@mod20/types";

interface SystemListMeta {
  label: string; // Plural, e.g. "Damage Types"
  singular: string; // e.g. "damage type"
  description: string;
  // Lists that can mark one item as the default (the API's
  // SYSTEM_LIST_KINDS_WITH_DEFAULT) describe what the default means
  defaultLabel?: string;
  // Lists whose items can belong to a group (the API's
  // SYSTEM_LIST_GROUP_KINDS): the list the groups come from
  groupKind?: SystemListKind;
}

/**
 * Display metadata for every list kind. Keyed by every SystemListKind, so the
 * compiler flags a kind added to @mod20/types without an entry here.
 */
export const SYSTEM_LIST_META: Record<SystemListKind, SystemListMeta> = {
  "creature-types": {
    label: "Creature Types",
    singular: "creature type",
    description: "The broad categories creatures in this system belong to.",
  },
  sizes: {
    label: "Sizes",
    singular: "size",
    description: "Size categories, from smallest to largest.",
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
  "weapon-proficiencies": {
    label: "Weapon Proficiencies",
    singular: "weapon proficiency",
    description:
      "Weapon groups or specific weapons characters can be proficient with.",
  },
  "armor-proficiencies": {
    label: "Armor Proficiencies",
    singular: "armor proficiency",
    description: "Kinds of armor characters can be trained to wear.",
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
    groupKind: "tool-groups",
  },
};

export const SYSTEM_LIST_KINDS = Object.keys(SYSTEM_LIST_META) as SystemListKind[];

export const isSystemListKind = (value: unknown): value is SystemListKind =>
  typeof value === "string" &&
  (SYSTEM_LIST_KINDS as readonly string[]).includes(value);
