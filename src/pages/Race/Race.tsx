import React from "react";
import { useParams, useNavigation, Link } from "react-router-dom";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { useRace, useSystem } from "../../hooks/useProvider";
import { useEntityImages } from "../../hooks/useImages";
import {
  formatSizeOptions,
  formatTraitMechanics,
  getRaceWithInheritance,
} from "../../utils/raceUtils";
import { hasText, htmlToText } from "../../utils/htmlUtils";
import { formatProficiencyGrant } from "../../utils/proficiencyUtils";
import { generateSlug } from "../../utils/slugUtils";
import { RaceProvider } from "../../provider/RaceProvider";
import { raceQuery } from "../../loaders/raceLoader";
import { SystemProvider } from "../../provider/SystemProvider";
import Hero from "../../components/Hero/Hero";
import EntitySidebar from "../../components/EntitySidebar";
import Breadcrumbs, {
  BreadcrumbItem,
} from "../../components/Breadcrumbs/Breadcrumbs";
import { Heading } from "../../components/Heading";
import Loading from "../../components/Loading/Loading";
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

const RaceContent: React.FC = () => {
  const navigation = useNavigation();
  const { systemSlug } = useParams();
  const { data, isError, error } = useRace();
  const { data: systemData } = useSystem();

  // A subrace shows its parent's values where it leaves fields empty, so the
  // parent race is loaded too (same cache entry as the parent's own page)
  const parentSummary = data?.parentRace ?? null;
  const { data: parentData, isPending: parentPending } = useQuery({
    ...raceQuery(systemSlug as string, parentSummary?.slug ?? ""),
    enabled: !!parentSummary,
  });

  const race =
    data && (!parentSummary || parentData)
      ? getRaceWithInheritance(data, parentData)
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

  const hasSpeedData =
    race.speedWalking ||
    race.speedFlying ||
    race.speedSwimming ||
    race.speedClimbing ||
    race.speedBurrowing;

  const backgroundImageUrl = raceBackgroundUrl || systemBackgroundUrl;

  // Lore sections in order, each with a page anchor: lore-{title slug},
  // numbered when two sections share a title
  const anchorCounts = new Map<string, number>();
  const loreSections = [...race.lore]
    .sort((a, b) => a.order - b.order)
    .map((section) => {
      const base = `lore-${generateSlug(section.title)}`;
      const seen = anchorCounts.get(base) ?? 0;
      anchorCounts.set(base, seen + 1);
      return { ...section, anchor: seen ? `${base}-${seen + 1}` : base };
    });

  // Damage and condition defenses; each item's rules show on hover
  const defenseRows = [
    { title: "Damage Resistances", entries: race.resistances.map(({ damageType, note }) => ({ item: damageType, note })) },
    { title: "Damage Immunities", entries: race.immunities.map(({ damageType, note }) => ({ item: damageType, note })) },
    { title: "Damage Vulnerabilities", entries: race.vulnerabilities.map(({ damageType, note }) => ({ item: damageType, note })) },
    { title: "Advantage on Saves Against", entries: race.conditionAdvantages.map(({ condition, note }) => ({ item: condition, note })) },
    { title: "Condition Immunities", entries: race.conditionImmunities.map(({ condition, note }) => ({ item: condition, note })) },
  ].filter(({ entries }) => entries.length > 0);

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: "Races",
      href: `/systems/${systemData?.slug}/races`,
    },
    ...(parentSummary
      ? [
          {
            label: parentSummary.name,
            href: `/systems/${systemData?.slug}/races/${parentSummary.slug}`,
          },
        ]
      : []),
    {
      label: race.name,
    },
  ];

  const navItems = [
    { id: "introduction", label: "Introduction" },
    { id: "race-features", label: "Features" },
    race.traits.length > 0 && { id: "traits", label: "Traits" },
    ...loreSections.map(({ anchor, title }) => ({ id: anchor, label: title })),
    race.subraces.length > 0 && { id: "subraces", label: "Subraces" },
  ].filter(Boolean) as Array<{ id: string; label: string }>;

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div className="content">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <div className="content__main-wrapper" id="introduction">
          <Hero name={race.name} backgroundImage={backgroundImageUrl} />

          <div className="content__main wysiwyg">
            {parentSummary && (
              <p className="race-subrace-of">
                Subrace of{" "}
                <Link to={`/systems/${systemSlug}/races/${parentSummary.slug}`}>
                  {parentSummary.name}
                </Link>
              </p>
            )}
            {race.introduction && (
              <div
                className="race-introduction text-lg"
                dangerouslySetInnerHTML={{ __html: race.introduction }}
              />
            )}
            <div className="content__main-block">
              <Heading size="large" id="race-features">
                Features
              </Heading>

              {race.features_description && (
                <div
                  className="race-features-description"
                  dangerouslySetInnerHTML={{
                    __html: race.features_description,
                  }}
                />
              )}

              <div className="content__section">
                <h3>Creature Type</h3>
                <div className="text-lg">
                  <p>{race.creatureType.name}</p>
                </div>
              </div>

              {(race.size.options.length > 0 || race.size.description) && (
                <div className="content__section">
                  <h3>Size</h3>
                  <div className="text-lg">
                    {race.size.options.length > 0 && (
                      <p>{formatSizeOptions(race.size.options)}</p>
                    )}
                  </div>
                  {race.size.description && <p>{race.size.description}</p>}
                </div>
              )}

              {hasSpeedData && (
                <div className="content__section">
                  <h3>Speed</h3>
                  {race.speedWalking && (
                    <p>
                      <strong>Walking:</strong> {race.speedWalking} feet
                    </p>
                  )}
                  {race.speedFlying && (
                    <p>
                      <strong>Flying:</strong> {race.speedFlying} feet
                    </p>
                  )}
                  {race.speedSwimming && (
                    <p>
                      <strong>Swimming:</strong> {race.speedSwimming} feet
                    </p>
                  )}
                  {race.speedClimbing && (
                    <p>
                      <strong>Climbing:</strong> {race.speedClimbing} feet
                    </p>
                  )}
                  {race.speedBurrowing && (
                    <p>
                      <strong>Burrowing:</strong> {race.speedBurrowing} feet
                    </p>
                  )}
                </div>
              )}

              {race.senses.length > 0 && (
                <div className="content__section">
                  <h3>Senses</h3>
                  {/* "Darkvision 60 ft"; the sense's shared rules on hover or expand */}
                  {race.senses.map(({ sense, range, note }) => (
                    <details key={sense.id} className="race-sense">
                      <summary
                        className="race-sense__summary"
                        title={htmlToText(sense.description)}
                      >
                        <strong>
                          {sense.name} {range} ft
                        </strong>
                        {note && <span> ({note})</span>}
                      </summary>
                      {hasText(sense.description) && (
                        <div
                          className="race-sense__rules"
                          dangerouslySetInnerHTML={{ __html: sense.description }}
                        />
                      )}
                    </details>
                  ))}
                </div>
              )}

              {defenseRows.length > 0 && (
                <div className="content__section">
                  <h3>Defenses</h3>
                  {defenseRows.map(({ title, entries }) => (
                    <p key={title} className="race-defense">
                      <strong>{title}:</strong>{" "}
                      {entries.map(({ item, note }, index) => (
                        <React.Fragment key={item.id}>
                          {index > 0 && ", "}
                          <span
                            className={`race-defense__item${hasText(item.description) ? " race-defense__item--has-rules" : ""}`}
                            title={htmlToText(item.description)}
                          >
                            {item.name}
                          </span>
                          {note && ` (${note})`}
                        </React.Fragment>
                      ))}
                    </p>
                  ))}
                </div>
              )}

            </div>
            {race.traits && race.traits.length > 0 && (
              <div className="content__main-block">
                <Heading size="large" id="traits">
                  Traits
                </Heading>
                {race.traits.map((link) => {
                  const mechanics = formatTraitMechanics(link);
                  return (
                    <div key={link.trait.id} className="content__section">
                      <h4>{link.trait.name}</h4>
                      {mechanics && (
                        <p>
                          <em>{mechanics}</em>
                        </p>
                      )}
                      {link.proficiencies.length > 0 && (
                        <ul className="race-trait__proficiencies">
                          {link.proficiencies.map((grant, index) => (
                            <li key={index}>{formatProficiencyGrant(grant)}</li>
                          ))}
                        </ul>
                      )}
                      {link.trait.description && (
                        <div
                          className="trait-description"
                          dangerouslySetInnerHTML={{
                            __html: link.trait.description,
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {loreSections.map(({ id, anchor, title, body }) => (
              <div key={id} className="content__main-block">
                <Heading size="large" id={anchor}>
                  {title}
                </Heading>
                {hasText(body) && (
                  <div
                    className="race-lore"
                    dangerouslySetInnerHTML={{ __html: body }}
                  />
                )}
              </div>
            ))}

            {race.subraces.length > 0 && (
              <div className="content__main-block">
                <Heading size="medium" id="subraces">
                  Subraces
                </Heading>
                <div className="content__section">
                  {race.subraces.map((subrace) => {
                    // The system's race list has the full subrace, for its introduction
                    const introduction = systemData?.character?.races?.find(
                      (systemRace) => systemRace.id === subrace.id,
                    )?.introduction;
                    return (
                      <Link
                        key={subrace.id}
                        to={`/systems/${systemSlug}/races/${subrace.slug}`}
                        className="race-subraces__item"
                      >
                        <h4>{subrace.name}</h4>
                        {hasText(introduction) && (
                          <p className="race-subraces__description">
                            {introduction.replace(/<[^>]*>/g, "").slice(0, 150)}
                            ...
                          </p>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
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
