import { getLabel } from "../../utils/systemLabels";
import React, { useState } from "react";
import { Link, useNavigation, useParams, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { EquipmentKind, EquipmentListSummary, ListItemRef, SystemListItemType, SystemType } from "@mod20/types";
import { Breadcrumbs, Search, type BreadcrumbItem } from "@mds/ui";

import { Heading } from "../../components/Heading";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { RulesTerm } from "../../components/RulesTerm";
import Select from "../../components/Select/Select";
import { WeaponProperties } from "../../components/WeaponProperties";
import { useEquipmentList } from "../../hooks/useEquipmentList";
import { useEntityImages } from "../../hooks/useImages";
import { useSystem } from "../../hooks/useProvider";
import { useSystemLists } from "../../hooks/useSystemList";
import { SystemProvider } from "../../provider/SystemProvider";
import { formatPrice } from "../../utils/currency";
import {
  EQUIPMENT_KIND_OPTIONS,
  EQUIPMENT_KIND_PLURALS,
  EQUIPMENT_KINDS,
  equipmentCategory,
  formatArmorClass,
  formatArmorRequirement,
  formatDamage,
  formatWeight,
  isEquipmentKind,
  matchesSearch,
} from "../../utils/equipmentUtils";
import { getEquipmentLabel } from "../../utils/systemLabels";
import "./Equipment.scss";

type ItemOf<K extends EquipmentKind> = Extract<EquipmentListSummary, { type: K }>;

// The lists the tables group by and take rules from, loaded together
const EQUIPMENT_PAGE_LISTS = ["weapon-categories", "armor-categories", "weapon-properties", "mastery-properties"] as const;

interface Column<T> {
  label: string;
  numeric?: boolean; // Right-aligned (weight, cost)
  render: (item: T) => React.ReactNode;
}

interface ItemGroup<T> {
  id: string;
  title?: string;
  items: T[];
}

/**
 * Items grouped by a category, in the category list's order (categories it
 * doesn't list follow, by name)
 */
const groupByCategory = <T,>(
  items: T[],
  category: (item: T) => { id: string; name: string },
  order: SystemListItemType[],
): Array<{ category: { id: string; name: string }; items: T[] }> => {
  const groups = new Map<string, { category: { id: string; name: string }; items: T[] }>();
  for (const item of items) {
    const { id, name } = category(item);
    const group = groups.get(id) ?? { category: { id, name }, items: [] };
    group.items.push(item);
    groups.set(id, group);
  }
  const position = (id: string) => {
    const index = order.findIndex((entry) => entry.id === id);
    return index === -1 ? order.length : index;
  };
  return [...groups.values()].sort(
    (a, b) =>
      position(a.category.id) - position(b.category.id) || a.category.name.localeCompare(b.category.name),
  );
};

const ItemTable = <T extends EquipmentListSummary>({
  items,
  columns,
  itemHref,
}: {
  items: T[];
  columns: Column<T>[];
  itemHref: (item: T) => string;
}) => (
  <div className="equipment__table-wrap">
    <table className="equipment__table text-s">
      <thead>
        <tr className="text-s--bold">
          <th>Name</th>
          {columns.map((column) => (
            <th key={column.label} className={column.numeric ? "equipment__number" : undefined}>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id}>
            <td>
              <Link to={itemHref(item)}>{item.name}</Link>
            </td>
            {columns.map((column) => (
              <td key={column.label} className={column.numeric ? "equipment__number" : undefined}>
                {column.render(item)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/**
 * Public index of a system's equipment: a section per type, each a table in
 * 5e style (weapons by category and melee or ranged, armor by category),
 * filtered by type and searched by name. Interim layout; redesigned from
 * Figma later.
 * Route: /systems/:systemSlug/equipment, filtered by the query: ?type=weapon,
 * ?category=<id> (any number) and ?kind=melee|ranged (weapons), as Weapon
 * Mastery links to the weapons it covers
 */
const Equipment: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) {
    return <h1>Error: Missing system slug</h1>;
  }

  return (
    <SystemProvider systemSlug={systemSlug}>
      <EquipmentContent systemSlug={systemSlug} />
    </SystemProvider>
  );
};

const EquipmentContent: React.FC<{ systemSlug: string }> = ({ systemSlug }) => {
  const navigation = useNavigation();
  const { data: system, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);
  const { data: items, isPending, isError: itemsError, error: itemsErrorMessage } = useEquipmentList(systemSlug);
  // Category orders for the weapon and armor groups, and the rules of
  // weapon properties and masteries (rows carry their names)
  const { lists } = useSystemLists(systemSlug, EQUIPMENT_PAGE_LISTS);
  const {
    "weapon-categories": weaponCategories,
    "armor-categories": armorCategories,
    "weapon-properties": weaponProperties,
    "mastery-properties": masteries,
  } = lists;
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const typeParam = params.get("type");
  const type: EquipmentKind | "" = isEquipmentKind(typeParam) ? typeParam : "";
  const categoryIds = params.getAll("category");
  const kind = params.get("kind");
  const setType = (next: EquipmentKind | "") =>
    setParams(
      (previous) => {
        const updated = new URLSearchParams(previous);
        if (next) updated.set("type", next);
        else updated.delete("type");
        return updated;
      },
      { replace: true },
    );
  const showAll = () => setParams(type ? { type } : {}, { replace: true });

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;
  if (itemsError) return <h1>Error: {itemsErrorMessage.message || "Something went wrong"}</h1>;

  if (navigation.state === "loading" || !system || isPending) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const title = getEquipmentLabel(system, { plural: true });
  const breadcrumbs: BreadcrumbItem[] = [
    { label: system.name, href: `/systems/${system.slug}` },
    { label: title },
  ];
  const shown = items.filter(
    (item) =>
      (!type || item.type === type) &&
      (categoryIds.length === 0 || categoryIds.includes(equipmentCategory(item)?.id ?? "")) &&
      (!kind || (item.type === "weapon" && item.weapon.kind === kind)) &&
      matchesSearch(item, search),
  );
  // Category and kind filters come from links (Weapon Mastery); name them
  const categoryNames = categoryIds.flatMap((id) =>
    [...weaponCategories, ...armorCategories].filter((category) => category.id === id).map((category) => category.name),
  );
  const isNarrowed = categoryIds.length > 0 || kind !== null;
  const ofType = <K extends EquipmentKind>(kind: K) =>
    shown.filter((item): item is ItemOf<K> => item.type === kind);

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div className="content">
        <div className="content__main-wrapper">
          <div className="content__breadcrumbs">
            <Breadcrumbs items={breadcrumbs} />
          </div>
          <Hero name={title} backgroundImage={systemBackgroundUrl} hideSpeaker hideMenu />
          <div className="content__main equipment">
            <div className="equipment__filters">
              <Search
                className="equipment__search"
                placeholder="Search by name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Select
                id="equipment-type"
                aria-label="Type"
                options={[{ value: "", label: "All types" }, ...EQUIPMENT_KIND_OPTIONS]}
                value={type}
                onChange={(event) => setType(isEquipmentKind(event.target.value) ? event.target.value : "")}
              />
            </div>

            {isNarrowed && (
              <p className="equipment__narrowed text-s">
                Showing only{" "}
                {[categoryNames.join(" or "), kind, type ? EQUIPMENT_KIND_PLURALS[type].toLowerCase() : "items"]
                  .filter(Boolean)
                  .join(" ")}
                .{" "}
                <button type="button" className="equipment__show-all" onClick={showAll}>
                  Show all
                </button>
              </p>
            )}

            {items.length === 0 && (
              <p className="equipment__empty text-m">
                This system has no {getEquipmentLabel(system, { plural: true, lowercase: true })} yet.
              </p>
            )}
            {items.length > 0 && shown.length === 0 && <p className="equipment__empty text-m">Nothing matches.</p>}

            <EquipmentSections
              system={system}
              weapons={ofType("weapon")}
              armor={ofType("armor")}
              tools={ofType("tool")}
              gear={ofType("gear")}
              packs={ofType("pack")}
              weaponCategories={weaponCategories}
              armorCategories={armorCategories}
              weaponProperties={weaponProperties}
              masteries={masteries}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

interface EquipmentSectionsProps {
  system: SystemType;
  weapons: ItemOf<"weapon">[];
  armor: ItemOf<"armor">[];
  tools: ItemOf<"tool">[];
  gear: ItemOf<"gear">[];
  packs: ItemOf<"pack">[];
  weaponCategories: SystemListItemType[];
  armorCategories: SystemListItemType[];
  weaponProperties: SystemListItemType[]; // Their rules, for tooltips
  masteries: SystemListItemType[];
}

const EquipmentSections: React.FC<EquipmentSectionsProps> = ({
  system,
  weapons,
  armor,
  tools,
  gear,
  packs,
  weaponCategories,
  armorCategories,
  weaponProperties,
  masteries,
}) => {
  const { gameplay } = system;
  // A list item a row names, with its rules from the system's list
  const withRules = (ref: ListItemRef, list: SystemListItemType[]) => ({
    ...ref,
    description: list.find((entry) => entry.id === ref.id)?.description,
  });
  const itemHref = (item: EquipmentListSummary) => `/systems/${system.slug}/equipment/${item.slug}`;
  const weight: Column<EquipmentListSummary> = {
    label: "Weight",
    numeric: true,
    render: (item) => (item.weight !== undefined ? formatWeight(item.weight, gameplay.units.weight.abbreviation) : "—"),
  };
  const cost: Column<EquipmentListSummary> = {
    label: "Cost",
    numeric: true,
    render: (item) => (item.cost ? formatPrice(item.cost, gameplay) : "—"),
  };

  // Weapons by category, then melee before ranged: "Simple Melee Weapons"
  const weaponGroups: ItemGroup<ItemOf<"weapon">>[] = groupByCategory(
    weapons,
    (item) => item.weapon.category,
    weaponCategories,
  ).flatMap(({ category, items }) =>
    (["melee", "ranged"] as const)
      .map((kind) => ({
        id: `${category.id}-${kind}`,
        title: `${category.name} ${kind === "melee" ? "Melee" : "Ranged"} Weapons`,
        items: items.filter((item) => item.weapon.kind === kind),
      }))
      .filter((group) => group.items.length > 0),
  );
  const armorGroups: ItemGroup<ItemOf<"armor">>[] = groupByCategory(
    armor,
    (item) => item.armor.category,
    armorCategories,
  ).map(({ category, items }) => ({ id: category.id, title: category.name, items }));

  const weaponColumns: Column<ItemOf<"weapon">>[] = [
    { label: "Damage", render: (item) => formatDamage(item.weapon.damage) },
    {
      label: "Properties",
      render: (item) => (
        <WeaponProperties
          properties={item.weapon.properties.map((entry) => ({ ...entry, property: withRules(entry.property, weaponProperties) }))}
          distanceUnit={gameplay.units.distance.abbreviation}
        />
      ),
    },
    {
      label: "Mastery",
      render: (item) =>
        item.weapon.mastery ? (
          <RulesTerm name={item.weapon.mastery.name} description={withRules(item.weapon.mastery, masteries).description} />
        ) : (
          "—"
        ),
    },
    weight,
    cost,
  ];
  const armorColumns: Column<ItemOf<"armor">>[] = [
    { label: getLabel(system, "armorClass"), render: (item) => formatArmorClass(item.armor.armorClass) },
    { label: "Requirement", render: (item) => formatArmorRequirement(item.armor.requirement) },
    { label: "Disadvantage", render: (item) => item.armor.disadvantageSkill?.name ?? "—" },
    weight,
    cost,
  ];
  const toolColumns: Column<ItemOf<"tool">>[] = [
    { label: "Ability", render: (item) => item.tool.ability.name },
    weight,
    cost,
  ];

  const sections: Record<EquipmentKind, React.ReactNode> = {
    weapon: weaponGroups.map((group) => (
      <React.Fragment key={group.id}>
        <Heading size="medium">{group.title}</Heading>
        <ItemTable items={group.items} columns={weaponColumns} itemHref={itemHref} />
      </React.Fragment>
    )),
    armor: armorGroups.map((group) => (
      <React.Fragment key={group.id}>
        <Heading size="medium">{group.title}</Heading>
        <ItemTable items={group.items} columns={armorColumns} itemHref={itemHref} />
      </React.Fragment>
    )),
    tool: tools.length > 0 && <ItemTable items={tools} columns={toolColumns} itemHref={itemHref} />,
    gear: gear.length > 0 && <ItemTable items={gear} columns={[weight, cost]} itemHref={itemHref} />,
    pack: packs.length > 0 && <ItemTable items={packs} columns={[weight, cost]} itemHref={itemHref} />,
  };
  const counts: Record<EquipmentKind, number> = {
    weapon: weapons.length,
    armor: armor.length,
    tool: tools.length,
    gear: gear.length,
    pack: packs.length,
  };

  return (
    <>
      {EQUIPMENT_KINDS.filter((kind) => counts[kind] > 0).map((kind) => (
        <section key={kind} className="equipment__section">
          <Heading size="large" id={kind}>
            {EQUIPMENT_KIND_PLURALS[kind]}
          </Heading>
          {sections[kind]}
        </section>
      ))}
    </>
  );
};

export default Equipment;
