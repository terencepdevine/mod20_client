import React from "react";
import { useNavigation, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";
import { PowerSystemType, ResourceTable } from "@mod20/types";

import { Heading } from "../../components/Heading";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { useEntityImages } from "../../hooks/useImages";
import { usePowerSystem, useSystem } from "../../hooks/useProvider";
import { PowerSystemProvider } from "../../provider/PowerSystemProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import { hasText } from "../../utils/htmlUtils";
import { joinNames } from "../../utils/joinNames";
import { tableColumns, tableRowsToForm } from "../../types/powerSystemForm";
import "./PowerSystem.scss";

/**
 * Public page of a power system (what a game system calls its
 * spellcasting): its rules, tiers, optional rules, formulas, categories,
 * components and resource tables, all in its own words. Interim layout;
 * redesigned from Figma later.
 * Route: /systems/:systemSlug/power-systems/:powerSystemSlug
 */
const PowerSystem: React.FC = () => {
  const { systemSlug, powerSystemSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <PowerSystemProvider systemSlug={systemSlug as string} powerSystemSlug={powerSystemSlug as string}>
        <PowerSystemContent />
      </PowerSystemProvider>
    </SystemProvider>
  );
};

const RECHARGE_TEXT = { shortRest: "a short or long rest", longRest: "a long rest" };

/** "Save DC: 8 + ability modifier + proficiency bonus" */
const formulaText = (parts: Array<string | false>) => parts.filter(Boolean).join(" + ");

/** The optional rules the power system uses, in its words */
const rulesText = (powerSystem: PowerSystemType): string[] => {
  const { rules, labels } = powerSystem;
  return [
    rules.ritual.enabled && rules.ritual.label,
    rules.concentration.enabled && rules.concentration.label,
    rules.book.enabled && labels.book,
    rules.focus.enabled && labels.focus,
  ].filter((rule): rule is string => !!rule);
};

const ResourceTableView: React.FC<{ table: ResourceTable; powerSystem: PowerSystemType }> = ({ table, powerSystem }) => {
  const unit = table.kind === "pool" || table.kind === "capacity" ? table.unit : "";
  const columns = tableColumns(table.kind, powerSystem.maxTier, powerSystem.labels.tier, unit);
  const rows = tableRowsToForm(table);
  return (
    <section className="power-system-page__table-section">
      <Heading size="medium" id={`table-${table.id}`}>
        {table.name}
      </Heading>
      <p className="power-system-page__note">
        Regained after {RECHARGE_TEXT[table.recharge]}.
        {table.kind === "pool" &&
          ` A ${powerSystem.labels.tier.toLowerCase()} costs ${table.tierCosts
            .map((cost, tier) => `${cost} (${tier + 1})`)
            .join(", ")} ${table.unit}.`}
      </p>
      <div className="power-system-page__scroll">
        <table className="power-system-page__table">
          <thead>
            <tr>
              <th scope="col">Level</th>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, level) => (
              <tr key={level}>
                <th scope="row">{level + 1}</th>
                {row.map((cell, column) => (
                  <td key={column}>{cell === "0" ? "—" : cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

const PowerSystemContent: React.FC = () => {
  const navigation = useNavigation();
  const { data: powerSystem, isError, error } = usePowerSystem();
  const { data: system } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (navigation.state === "loading" || !powerSystem || !system) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const { labels, formulas } = powerSystem;
  const tiers = [
    ...(labels.tierZero ? [labels.tierZero] : []),
    ...(powerSystem.maxTier ? [`${labels.tier} 1 to ${powerSystem.maxTier}`] : []),
  ];
  const facts = [
    { label: labels.power.plural, value: joinNames(tiers, "and") },
    { label: "Rules", value: joinNames(rulesText(powerSystem), "and") },
    {
      label: "Save DC",
      value:
        formulas.saveDC.enabled &&
        formulaText([
          String(formulas.saveDC.base),
          formulas.saveDC.addAbility && "ability modifier",
          formulas.saveDC.addProficiencyBonus && "proficiency bonus",
        ]),
    },
    {
      label: "Attack",
      value:
        formulas.attack.enabled &&
        formulaText([
          formulas.attack.addAbility && "ability modifier",
          formulas.attack.addProficiencyBonus && "proficiency bonus",
        ]),
    },
    {
      label: "Components",
      value: powerSystem.components.map((component) => `${component.name} (${component.abbreviation})`).join(", "),
    },
  ].filter((fact) => fact.value);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: system.name, href: `/systems/${system.slug}` },
    { label: powerSystem.name },
  ];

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
          <Hero name={powerSystem.name} backgroundImage={systemBackgroundUrl} hideSpeaker hideMenu />
          <div className="content__main wysiwyg power-system-page">
            {facts.length > 0 && (
              <dl className="power-system-page__facts">
                {facts.map((fact) => (
                  <div key={fact.label} className="power-system-page__fact">
                    <dt className="power-system-page__label">{fact.label}:</dt>
                    <dd className="power-system-page__value">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {hasText(powerSystem.description) && (
              <div dangerouslySetInnerHTML={{ __html: powerSystem.description as string }} />
            )}

            {powerSystem.categories.length > 0 && (
              <>
                <Heading size="large" id="categories">
                  Categories
                </Heading>
                <dl className="power-system-page__categories">
                  {powerSystem.categories.map((category) => (
                    <div key={category.id}>
                      <dt className="power-system-page__label">{category.name}</dt>
                      {hasText(category.description) && (
                        <dd
                          className="power-system-page__value"
                          dangerouslySetInnerHTML={{ __html: category.description as string }}
                        />
                      )}
                    </div>
                  ))}
                </dl>
              </>
            )}

            {powerSystem.resourceTables.map((table) => (
              <ResourceTableView key={table.id} table={table} powerSystem={powerSystem} />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PowerSystem;
