import React from "react";
import { useParams, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { RaceTraitType } from "@mod20/types";
import { useRace, useSystem } from "../../hooks/useProvider";
import { useEntityImages } from "../../hooks/useImages";
import { formatTraitBadges, resolveRaceWithParent } from "../../utils/raceDisplay";
import { hasText } from "../../utils/htmlUtils";
import { generateSlug } from "../../utils/slugUtils";
import { getFeatLabel, getRaceLabel, getLabel } from "../../utils/systemLabels";
import { RaceProvider } from "../../provider/RaceProvider";
import { raceQuery } from "../../loaders/raceLoader";
import { SystemProvider } from "../../provider/SystemProvider";
import Hero from "../../components/Hero/Hero";
import EntitySidebar from "../../components/EntitySidebar";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";
import { Heading } from "../../components/Heading";
import Loading from "../../components/Loading/Loading";
import { LineageTable } from "../../components/LineageTable";
import { RaceCard } from "../../components/RaceCard";
import { ChoiceList } from "../../components/ChoiceList";
import { useRaces } from "../../hooks/useRaces";
import { RaceStatBlock } from "../../components/RaceStatBlock";
import { FeatGrantText } from "../../components/FeatGrantText";
import { PowerGrantText } from "../../components/PowerGrantText";
import "./Race.scss";

const Race: React.FC = () => {
  const { systemSlug, sectionSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <RaceProvider
        systemSlug={systemSlug as string}
        sectionSlug={sectionSlug as string}
      >
        <RaceContent />
      </RaceProvider>
    </SystemProvider>
  );
};

interface TraitCardProps {
  link: RaceTraitType;
  systemSlug: string; // For feat and power links
  featLabels: { singular: string; plural: string }; // What the system calls feats
}

// One trait, with its level and uses as badges, the feats and powers it
// grants, and its choices
const TraitCard: React.FC<TraitCardProps> = ({ link, systemSlug, featLabels }) => (
  <article className="race-page__trait">
    <header className="race-page__trait-header">
      <h4 className="race-page__trait-name">{link.trait.name}</h4>
      {formatTraitBadges(link).map((badge) => (
        <span key={badge} className="race-page__badge">
          {badge}
        </span>
      ))}
    </header>
    {hasText(link.trait.description) && (
      <div
        className="race-page__trait-description"
        dangerouslySetInnerHTML={{ __html: link.trait.description }}
      />
    )}
    {link.featGrants.map((grant, index) => (
      <p key={index} className="race-page__trait-grant text-s">
        <FeatGrantText grant={grant} systemSlug={systemSlug} columns={[]} featLabels={featLabels} />
      </p>
    ))}
    {link.powerGrants.map((grant, index) => (
      <div key={index} className="race-page__trait-grant text-s">
        <PowerGrantText grant={grant} systemSlug={systemSlug} columns={[]} />
      </div>
    ))}
    {/* A race has no class table: no counts name a column */}
    <ChoiceList choices={link.choices} systemSlug={systemSlug} columns={[]} featLabels={featLabels} />
  </article>
);

const RaceContent: React.FC = () => {
  const navigation = useNavigation();
  const { systemSlug } = useParams();
  const { data, isError, error } = useRace();
  const { data: systemData } = useSystem();
  // Subrace cards come from the system's race summaries (one shared fetch)
  const { data: races = [] } = useRaces(systemSlug as string);
  const featLabels = {
    singular: getFeatLabel(systemData, { lowercase: true }),
    plural: getFeatLabel(systemData, { plural: true, lowercase: true }),
  };

  // A subrace shows its parent's values where it leaves fields empty, so the
  // parent race is loaded too (same cache entry as the parent's own page)
  const parentSummary = data?.parentRace ?? null;
  const { data: parentData, isPending: parentPending } = useQuery({
    ...raceQuery(systemSlug as string, parentSummary?.slug ?? ""),
    enabled: !!parentSummary,
  });

  const race =
    data && (!parentSummary || parentData)
      ? resolveRaceWithParent(data, parentData)
      : null;

  const { backgroundImageUrl: raceBackgroundUrl, galleryImageUrls } =
    useEntityImages(race);
  const { backgroundImageUrl: systemBackgroundUrl } =
    useEntityImages(systemData);

  if (isError && error !== null) {
    return <h1>Error: {error.message || "Something went wrong"}</h1>;
  }

  if (
    navigation.state === "loading" ||
    !race ||
    (parentSummary && parentPending)
  ) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const backgroundImageUrl = raceBackgroundUrl || systemBackgroundUrl;
  const racesPath = `/systems/${systemSlug}/races`;

  // Page anchors: {prefix}-{title slug}, numbered when two titles match
  const anchorCounts = new Map<string, number>();
  const anchorFor = (prefix: string, title: string) => {
    const base = `${prefix}-${generateSlug(title)}`;
    const seen = anchorCounts.get(base) ?? 0;
    anchorCounts.set(base, seen + 1);
    return seen ? `${base}-${seen + 1}` : base;
  };

  const lineages = race.lineages.map((lineage) => ({
    ...lineage,
    anchor: anchorFor("lineage", lineage.name),
  }));
  const loreSections = [...race.lore]
    .sort((a, b) => a.order - b.order)
    .map((section) => ({ ...section, anchor: anchorFor("lore", section.title) }));

  const hasTraits =
    race.parentTraits.length > 0 ||
    race.traits.length > 0 ||
    hasText(race.features_description);

  const subraces = races.filter((entry) => entry.parentRace?.id === race.id);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: systemData?.name ?? "System", href: `/systems/${systemSlug}` },
    { label: getRaceLabel(systemData, { plural: true }), href: racesPath },
    ...(parentSummary
      ? [{ label: parentSummary.name, href: `${racesPath}/${parentSummary.slug}` }]
      : []),
    { label: race.name },
  ];

  // Sidebar links, matching the visible sections in order. The stat block
  // always has a creature type, so it always shows.
  const navItems = [
    { id: "stat-block", label: `${getLabel(systemData, "trait", { plural: true })} Overview` },
    hasTraits && { id: "traits", label: getLabel(systemData, "trait", { plural: true }) },
    ...lineages.map(({ anchor, name }) => ({ id: anchor, label: name })),
    subraces.length > 0 && {
      id: "subraces",
      label: getRaceLabel(systemData, { sub: true, plural: true }),
    },
    ...loreSections.map(({ anchor, title }) => ({ id: anchor, label: title })),
  ].filter(Boolean) as Array<{ id: string; label: string }>;

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div className="content">
        <div className="content__main-wrapper" id="introduction">
          <div className="content__breadcrumbs">
            <Breadcrumbs items={breadcrumbs} />
          </div>
          <Hero name={race.name} backgroundImage={backgroundImageUrl} />

          <div className="content__main wysiwyg race-page">
            {hasText(race.introduction) && (
              <div
                className="race-page__introduction text-lg"
                dangerouslySetInnerHTML={{ __html: race.introduction }}
              />
            )}

            {systemData && (
              <RaceStatBlock id="stat-block" race={race} distanceUnit={systemData.gameplay.units.distance} />
            )}

            {hasTraits && (
              <section className="race-page__section">
                <Heading size="large" id="traits">
                  {getLabel(systemData, "trait", { plural: true })}
                </Heading>
                {hasText(race.features_description) && (
                  <div dangerouslySetInnerHTML={{ __html: race.features_description }} />
                )}
                {race.parentTraits.length > 0 && parentSummary && (
                  <>
                    <h3 className="race-page__group-title">From {parentSummary.name}</h3>
                    {race.parentTraits.map((link) => (
                      <TraitCard
                        key={link.trait.id}
                        link={link}
                        systemSlug={systemSlug as string}
                        featLabels={featLabels}
                      />
                    ))}
                    {race.traits.length > 0 && (
                      <h3 className="race-page__group-title">{race.name}</h3>
                    )}
                  </>
                )}
                {race.traits.map((link) => (
                  <TraitCard
                        key={link.trait.id}
                        link={link}
                        systemSlug={systemSlug as string}
                        featLabels={featLabels}
                      />
                ))}
              </section>
            )}

            {lineages.map((lineage) => (
              <section key={lineage.id} className="race-page__section">
                <Heading size="large" id={lineage.anchor}>
                  {lineage.name}
                </Heading>
                {hasText(lineage.description) && (
                  <div dangerouslySetInnerHTML={{ __html: lineage.description }} />
                )}
                <LineageTable lineage={lineage} systemSlug={systemSlug as string} />
              </section>
            ))}

            {subraces.length > 0 && (
              <section className="race-page__section">
                <Heading size="large" id="subraces">
                  {getRaceLabel(systemData, { sub: true, plural: true })}
                </Heading>
                <div className="race-card-grid">
                  {subraces.map((subrace) => (
                    <RaceCard key={subrace.id} race={subrace} systemSlug={systemSlug as string} systemId={race.system} />
                  ))}
                </div>
              </section>
            )}

            {loreSections.map(({ id, anchor, title, body }) => (
              <section key={id} className="race-page__section">
                <Heading size="large" id={anchor}>
                  {title}
                </Heading>
                {hasText(body) && <div dangerouslySetInnerHTML={{ __html: body }} />}
              </section>
            ))}
          </div>
        </div>
        <EntitySidebar
          entityName={race.name}
          galleryImageUrls={galleryImageUrls}
          characterSheets={race.characterSheets}
          navItems={navItems}
        />
      </div>
    </motion.div>
  );
};

export default Race;
