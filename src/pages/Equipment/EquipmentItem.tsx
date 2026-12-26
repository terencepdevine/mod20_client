import { getLabel } from "../../utils/systemLabels";
import React from "react";
import { Link, useNavigation, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { EquipmentType, SystemType } from "@mod20/types";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";

import EntitySidebar from "../../components/EntitySidebar";
import { Heading } from "../../components/Heading";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { RulesTerm } from "../../components/RulesTerm";
import { WeaponProperties } from "../../components/WeaponProperties";
import { useEntityImages } from "../../hooks/useImages";
import { useEquipment, useSystem } from "../../hooks/useProvider";
import { EquipmentProvider } from "../../provider/EquipmentProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import { formatPrice } from "../../utils/currency";
import {
  EQUIPMENT_KIND_LABELS,
  formatArmorClass,
  formatArmorRequirement,
  formatDamage,
  formatWeight,
} from "../../utils/equipmentUtils";
import { hasText } from "../../utils/htmlUtils";
import { getEquipmentLabel } from "../../utils/systemLabels";
import "./Equipment.scss";

// Where a property's or mastery's rules are on the page
const rulesId = (id: string) => `rules-${id}`;

/**
 * Public page of one item: its stat block, description, the rules of its
 * properties and mastery, and what a pack holds or a tool crafts. Interim
 * layout; redesigned from Figma later.
 * Route: /systems/:systemSlug/equipment/:equipmentSlug
 */
const EquipmentItem: React.FC = () => {
  const { systemSlug, equipmentSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <EquipmentProvider systemSlug={systemSlug as string} equipmentSlug={equipmentSlug as string}>
        <EquipmentItemContent />
      </EquipmentProvider>
    </SystemProvider>
  );
};

const EquipmentItemContent: React.FC = () => {
  const navigation = useNavigation();
  const { data: item, isError, error } = useEquipment();
  const { data: system } = useSystem();
  const { galleryImageUrls } = useEntityImages(item);
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (navigation.state === "loading" || !item || !system) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const breadcrumbs: BreadcrumbItem[] = [
    { label: getEquipmentLabel(system, { plural: true }), href: `/systems/${system.slug}/equipment` },
    { label: item.name },
  ];
  const rules = rulesEntries(item);
  const linked = linkedItems(item);
  const navItems = [
    { id: "statistics", label: "Statistics" },
    ...(hasText(item.description) ? [{ id: "description", label: "Description" }] : []),
    ...(rules.length > 0 ? [{ id: "rules", label: "Rules" }] : []),
    ...(linked ? [{ id: "linked-items", label: linked.title }] : []),
  ];

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div className="content">
        <div className="content__main-wrapper">
          <div className="content__breadcrumbs">
            <Breadcrumbs items={breadcrumbs} />
          </div>
          <Hero name={item.name} backgroundImage={systemBackgroundUrl} />
          <div className="content__main wysiwyg equipment">
            <StatBlock item={item} system={system} />

            {hasText(item.description) && (
              <div id="description" className="text-l" dangerouslySetInnerHTML={{ __html: item.description }} />
            )}

            {rules.length > 0 && (
              <section className="equipment__section">
                <Heading size="large" id="rules">
                  Rules
                </Heading>
                {rules.map((entry) => (
                  <div key={entry.id} id={rulesId(entry.id)} className="equipment__rules">
                    <Heading size="small">{entry.title}</Heading>
                    <div dangerouslySetInnerHTML={{ __html: entry.description }} />
                  </div>
                ))}
              </section>
            )}

            {linked && (
              <section className="equipment__section">
                <Heading size="large" id="linked-items">
                  {linked.title}
                </Heading>
                <ul className="equipment__linked">
                  {linked.entries.map(({ item: other, quantity }) => (
                    <li key={other.id}>
                      {quantity !== undefined && `${quantity} × `}
                      <Link to={`/systems/${system.slug}/equipment/${other.slug}`}>{other.name}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
        <EntitySidebar entityName={item.name} galleryImageUrls={galleryImageUrls} navItems={navItems} />
      </div>
    </motion.div>
  );
};

/** The rules text of a weapon's properties and mastery, in order */
const rulesEntries = (item: EquipmentType): Array<{ id: string; title: string; description: string }> => {
  if (item.type !== "weapon") return [];
  const terms = [
    ...item.weapon.properties.map((entry) => ({ ...entry.property, title: entry.property.name })),
    ...(item.weapon.mastery ? [{ ...item.weapon.mastery, title: `Mastery: ${item.weapon.mastery.name}` }] : []),
  ];
  return terms.flatMap((term) =>
    hasText(term.description) ? [{ id: term.id, title: term.title, description: term.description }] : [],
  );
};

/** What a pack holds or a tool crafts, with links */
const linkedItems = (item: EquipmentType) => {
  if (item.type === "pack" && item.pack.contents.length > 0) {
    return { title: "Contents", entries: item.pack.contents };
  }
  if (item.type === "tool" && item.tool.craft.length > 0) {
    return { title: "Craft", entries: item.tool.craft.map((craft) => ({ item: craft, quantity: undefined })) };
  }
  return null;
};

/**
 * The item's statistics for its type, as label and value rows. Properties
 * and the mastery link to their rules below.
 */
const StatBlock: React.FC<{ item: EquipmentType; system: SystemType }> = ({ item, system }) => {
  const { gameplay } = system;
  // A term links to its rules on the page when it has some
  const rulesHref = (term: { id: string; description?: string }) =>
    hasText(term.description) ? `#${rulesId(term.id)}` : undefined;

  const rows: Array<[string, React.ReactNode]> = [];
  switch (item.type) {
    case "weapon": {
      const { weapon } = item;
      rows.push(
        ["Category", `${weapon.category.name} ${weapon.kind === "melee" ? "Melee" : "Ranged"} Weapon`],
        ["Damage", formatDamage(weapon.damage)],
        [
          "Properties",
          <WeaponProperties
            properties={weapon.properties}
            distanceUnit={gameplay.units.distance.abbreviation}
            rulesHref={rulesHref}
          />,
        ],
        [
          "Mastery",
          weapon.mastery ? <RulesTerm name={weapon.mastery.name} href={rulesHref(weapon.mastery)} /> : "—",
        ],
      );
      break;
    }
    case "armor": {
      const { armor } = item;
      rows.push(
        ["Category", armor.category.name],
        [getLabel(system, "armorClass"), formatArmorClass(armor.armorClass)],
        ["Requirement", formatArmorRequirement(armor.requirement)],
        ["Disadvantage", armor.disadvantageSkill?.name ?? "—"],
      );
      break;
    }
    case "tool": {
      const { tool } = item;
      rows.push(["Proficiency", tool.proficiency.name], ["Ability", tool.ability.name]);
      if (tool.utilize.length > 0) {
        rows.push([
          "Utilize",
          tool.utilize.map((entry) => `${entry.text}${entry.dc !== undefined ? ` (DC ${entry.dc})` : ""}`).join(", "),
        ]);
      }
      break;
    }
    case "gear":
      rows.push(["Category", item.gear.category.name]);
      break;
    case "pack":
      rows.push(["Type", EQUIPMENT_KIND_LABELS.pack]);
      break;
  }
  rows.push(
    ["Weight", item.weight !== undefined ? formatWeight(item.weight, gameplay.units.weight.abbreviation) : "—"],
    ["Cost", item.cost ? formatPrice(item.cost, gameplay) : "—"],
  );

  return (
    <dl id="statistics" className="equipment__stats">
      {rows.map(([label, value]) => (
        <div key={label} className="equipment__stat">
          <dt className="text-s--bold">{label}</dt>
          <dd className="text-m">{value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default EquipmentItem;
