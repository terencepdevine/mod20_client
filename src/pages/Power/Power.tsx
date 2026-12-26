import React from "react";
import { useNavigation, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";
import { PowerType, SystemType } from "@mod20/types";

import EntitySidebar from "../../components/EntitySidebar";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { useCastingLabels } from "../../hooks/useCastingLabels";
import { useEntityImages } from "../../hooks/useImages";
import { usePower, useSystem } from "../../hooks/useProvider";
import { PowerProvider } from "../../provider/PowerProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import { hasText } from "../../utils/htmlUtils";
import { effectText, powerText, saveText } from "../../utils/powerText";
import "./Power.scss";

/**
 * Public page of one power, worded like a 2024 spell: "Level 3 Evocation
 * (Sorcerer, Wizard)" or "Version 2 Exploit (Netrunner)", then casting time,
 * range, components and duration, the description, and the higher tiers or
 * tier 0 upgrade. Interim layout; redesigned from Figma later.
 * Route: /systems/:systemSlug/powers/:powerSystemSlug/:powerSlug
 */
const Power: React.FC = () => {
  const { systemSlug, powerSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <PowerProvider systemSlug={systemSlug as string} powerSlug={powerSlug as string}>
        <PowerContent />
      </PowerProvider>
    </SystemProvider>
  );
};

const PowerContent: React.FC = () => {
  const navigation = useNavigation();
  const { data: power, isError, error } = usePower();
  const { data: system } = useSystem();

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;
  if (navigation.state === "loading" || !power || !system) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }
  return <PowerView power={power} system={system} />;
};

const PowerView: React.FC<{ power: PowerType; system: SystemType }> = ({ power, system }) => {
  const words = useCastingLabels(power.powerSystem);
  const { galleryImageUrls } = useEntityImages(power);
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);
  const texts = powerText(power, words, system.gameplay);

  const rows = [
    { label: "Casting Time", value: texts.castingTime },
    { label: "Range", value: texts.range },
    { label: "Components", value: texts.components },
    { label: "Duration", value: texts.duration },
    // Generated from the effects: "8d6 Fire, +1d6 for each Level above 3"
    ...power.effects.map((effect) => ({ label: effect.kind === "damage" ? "Damage" : "Healing", value: effectText(effect, power) })),
    { label: "Saving Throw", value: saveText(power.savingThrow, power.saveEffect) },
  ].filter((row) => row.value);
  const tierText = power.tier > 0 ? power.higherTiers : power.tierZeroUpgrade;
  const tierTitle = power.tier > 0 ? texts.higherTiersTitle : texts.tierZeroUpgradeTitle;

  const breadcrumbs: BreadcrumbItem[] = [
    { label: words.powers, href: `/systems/${system.slug}/powers/${power.powerSystem.slug}` },
    { label: power.name },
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
          <Hero name={power.name} backgroundImage={systemBackgroundUrl} />
          <div className="content__main wysiwyg power-page">
            <p className="power-page__tier-line">{texts.tierLine}</p>
            <dl className="power-page__stats">
              {rows.map((row, index) => (
                <div key={`${row.label}-${index}`} className="power-page__stat">
                  <dt className="power-page__label">{row.label}:</dt>
                  <dd className="power-page__value">{row.value}</dd>
                </div>
              ))}
            </dl>

            {hasText(power.description) && (
              <div id="description" dangerouslySetInnerHTML={{ __html: power.description as string }} />
            )}

            {hasText(tierText) && (
              <div id="higher-tiers" className="power-page__tier-text">
                <strong className="power-page__tier-title">{tierTitle}.</strong>
                <div dangerouslySetInnerHTML={{ __html: tierText as string }} />
              </div>
            )}
          </div>
        </div>
        <EntitySidebar entityName={power.name} galleryImageUrls={galleryImageUrls} navItems={[]} />
      </div>
    </motion.div>
  );
};

export default Power;
