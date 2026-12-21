import { useNavigation, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";

import EntitySidebar from "../../components/EntitySidebar";
import { FeatureEntry } from "../../components/FeatureEntry";
import { Heading } from "../../components/Heading";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { useEntityImages } from "../../hooks/useImages";
import { useFeat, useSystem } from "../../hooks/useProvider";
import { FeatProvider } from "../../provider/FeatProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import { formatAbilityScoreIncrease } from "../../utils/abilityScoreIncrease";
import { formatFeatCategoryLine } from "../../utils/featUtils";
import { hasText } from "../../utils/htmlUtils";
import { formatProficiencyGrant } from "../../utils/proficiencyUtils";
import { getFeatLabel } from "../../utils/systemLabels";
import "./Feat.scss";

/**
 * Public page of one feat: its category line with prerequisites, benefits,
 * ability score increase, proficiency grants and its features (uses,
 * choices). Interim layout; redesigned from Figma later.
 * Route: /systems/:systemSlug/feats/:featSlug
 */
const Feat: React.FC = () => {
  const { systemSlug, featSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <FeatProvider systemSlug={systemSlug as string} featSlug={featSlug as string}>
        <FeatContent />
      </FeatProvider>
    </SystemProvider>
  );
};

const FeatContent: React.FC = () => {
  const navigation = useNavigation();
  const { data: feat, isError, error } = useFeat();
  const { data: system } = useSystem();
  const { galleryImageUrls } = useEntityImages(feat);
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (navigation.state === "loading" || !feat || !system) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const featLabel = getFeatLabel(system);
  const features = [...(feat.features ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const breadcrumbs: BreadcrumbItem[] = [
    { label: getFeatLabel(system, { plural: true }), href: `/systems/${system.slug}/feats` },
    { label: feat.name },
  ];
  const navItems = [
    ...(hasText(feat.introduction) ? [{ id: "benefits", label: "Benefits" }] : []),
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
          <Hero name={feat.name} backgroundImage={systemBackgroundUrl} />
          <div className="content__main wysiwyg feat">
            <p className="feat__category text-m--italic">{formatFeatCategoryLine(feat, featLabel)}</p>

            {hasText(feat.introduction) && (
              <div id="benefits" className="text-l" dangerouslySetInnerHTML={{ __html: feat.introduction }} />
            )}

            {(feat.abilityScoreIncrease || feat.proficiencies.length > 0 || feat.repeatable) && (
              <ul className="feat__benefits">
                {feat.abilityScoreIncrease && (
                  <li>
                    <strong>Ability Score Increase.</strong>{" "}
                    {formatAbilityScoreIncrease(feat.abilityScoreIncrease)}.
                  </li>
                )}
                {feat.proficiencies.length > 0 && (
                  <li>
                    <strong>Proficiencies.</strong> {feat.proficiencies.map(formatProficiencyGrant).join("; ")}.
                  </li>
                )}
                {feat.repeatable && (
                  <li>
                    <strong>Repeatable.</strong> You can take this {featLabel.toLowerCase()} more than once.
                  </li>
                )}
              </ul>
            )}

            {features.length > 0 && (
              <Heading size="large" id="features">
                Benefits
              </Heading>
            )}
            {features.map((feature) => (
              <FeatureEntry key={feature.id} feature={feature} columns={[]} systemSlug={system.slug} />
            ))}
          </div>
        </div>
        <EntitySidebar entityName={feat.name} galleryImageUrls={galleryImageUrls} navItems={navItems} />
      </div>
    </motion.div>
  );
};

export default Feat;
