import React from "react";
import { Link, useNavigation, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";

import EntitySidebar from "../../components/EntitySidebar";
import { FeatGrantText } from "../../components/FeatGrantText";
import { FeatureEntry } from "../../components/FeatureEntry";
import { Heading } from "../../components/Heading";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { StartingEquipmentText } from "../../components/StartingEquipmentText";
import { useEntityImages } from "../../hooks/useImages";
import { useBackground, useSystem } from "../../hooks/useProvider";
import { BackgroundProvider } from "../../provider/BackgroundProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import {
  BACKGROUND_PROFICIENCY_ROWS,
  formatBackgroundAbilities,
  formatBackgroundProficiencies,
} from "../../utils/backgroundUtils";
import { hasText } from "../../utils/htmlUtils";
import { getBackgroundLabel, getFeatLabel, getLabel } from "../../utils/systemLabels";
import "./Background.scss";

/**
 * Public page of one background, in the 2024 layout: Ability Scores, Feat,
 * Skill Proficiencies, Tool Proficiency and Equipment, then the
 * introduction and any features. Interim layout; redesigned from Figma later.
 * Route: /systems/:systemSlug/backgrounds/:backgroundSlug
 */
const Background: React.FC = () => {
  const { systemSlug, backgroundSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <BackgroundProvider systemSlug={systemSlug as string} backgroundSlug={backgroundSlug as string}>
        <BackgroundContent />
      </BackgroundProvider>
    </SystemProvider>
  );
};

const BackgroundContent: React.FC = () => {
  const navigation = useNavigation();
  const { data: background, isError, error } = useBackground();
  const { data: system } = useSystem();
  const { galleryImageUrls, backgroundImageUrl } = useEntityImages(background);
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (navigation.state === "loading" || !background || !system) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const featLabels = {
    singular: getFeatLabel(system, { lowercase: true }),
    plural: getFeatLabel(system, { plural: true, lowercase: true }),
  };
  const features = [...(background.features ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  // The 2024 rows; empty ones are left out
  const rows: Array<{ label: string; value: React.ReactNode }> = [
    {
      label: `${getLabel(system, "ability")} Scores`,
      value: background.abilityScoreIncrease && formatBackgroundAbilities(background.abilityScoreIncrease),
    },
    {
      label: getFeatLabel(system, { plural: background.featGrants.length > 1 }),
      value: background.featGrants.length > 0 && (
        <span className="background-page__feats">
          {background.featGrants.map((grant, index) =>
            // A fixed feat is named (and linked); a choice is a sentence
            grant.type === "fixed" ? (
              <span key={index}>
                {grant.feats.map((feat, featIndex) => (
                  <React.Fragment key={feat.id}>
                    {featIndex > 0 && ", "}
                    <Link to={`/systems/${system.slug}/feats/${feat.slug}`}>{feat.name}</Link>
                  </React.Fragment>
                ))}
              </span>
            ) : (
              <span key={index}>
                <FeatGrantText grant={grant} systemSlug={system.slug} columns={[]} featLabels={featLabels} />
              </span>
            ),
          )}
        </span>
      ),
    },
    ...BACKGROUND_PROFICIENCY_ROWS.map(({ category, label }) => ({
      label,
      value: formatBackgroundProficiencies(background, category),
    })),
    {
      label: "Equipment",
      value: background.startingEquipment && (
        <StartingEquipmentText
          startingEquipment={background.startingEquipment}
          systemSlug={system.slug}
          gameplay={system.gameplay}
        />
      ),
    },
  ].filter((row) => row.value);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: getBackgroundLabel(system, { plural: true }), href: `/systems/${system.slug}/backgrounds` },
    { label: background.name },
  ];
  const navItems = [
    ...(rows.length ? [{ id: "traits", label: getLabel(system, "trait", { plural: true }) }] : []),
    ...(hasText(background.introduction) ? [{ id: "introduction", label: "Introduction" }] : []),
    ...features.map((feature) => ({ id: `feature-${feature.id}`, label: feature.name })),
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
          <Hero name={background.name} backgroundImage={backgroundImageUrl || systemBackgroundUrl} />
          <div className="content__main wysiwyg background-page">
            {rows.length > 0 && (
              <dl id="traits" className="background-page__traits">
                {rows.map((row) => (
                  <div key={row.label} className="background-page__row">
                    <dt className="background-page__label">{row.label}:</dt>
                    <dd className="background-page__value">{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {hasText(background.introduction) && (
              <div
                id="introduction"
                className="background-page__introduction"
                dangerouslySetInnerHTML={{ __html: background.introduction }}
              />
            )}

            {features.length > 0 && (
              <Heading size="large" id="features">
                {getLabel(system, "feature", { plural: true })}
              </Heading>
            )}
            {features.map((feature) => (
              <FeatureEntry key={feature.id} feature={feature} columns={[]} systemSlug={system.slug} />
            ))}
          </div>
        </div>
        <EntitySidebar
          entityName={background.name}
          galleryImageUrls={galleryImageUrls}
          characterSheets={background.characterSheets}
          navItems={navItems}
        />
      </div>
    </motion.div>
  );
};

export default Background;
