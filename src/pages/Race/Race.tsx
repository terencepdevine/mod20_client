import { useParams } from "react-router-dom";
import { RaceType } from "@mod20/types";
import { useRace, useSystem } from "../../hooks/useProvider";
import { useEntityImages } from "../../hooks/useImages";
import { RaceProvider } from "../../provider/RaceProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import Hero from "../../components/Hero/Hero";
import Card from "../../components/Card/Card";
import EntitySidebar from "../../components/EntitySidebar";
import { BreadcrumbItem } from "../../components/Breadcrumbs/Breadcrumbs";
import { Heading } from "../../components/Heading";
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
  const { data, isPending, isError, error } = useRace();
  const { data: systemData } = useSystem();
  const race = data as RaceType;

  const { backgroundImageUrl: raceBackgroundUrl, galleryImageUrls } =
    useEntityImages(race);
  const { backgroundImageUrl: systemBackgroundUrl } =
    useEntityImages(systemData);

  if (isPending) return <h1>Loading...</h1>;
  if (isError && error !== null)
    return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (!data) {
    return <div>Error: Race data is missing.</div>;
  }

  const hasSpeedData =
    race.speedWalking ||
    race.speedFlying ||
    race.speedSwimming ||
    race.speedClimbing ||
    race.speedBurrowing;

  const backgroundImageUrl = raceBackgroundUrl || systemBackgroundUrl;

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: systemData?.name || "System",
      href: `/systems/${systemData?.slug}`,
    },
    {
      label: "Races",
    },
  ];

  const navItems = [
    hasSpeedData && { id: "speeds", label: "Speed" },
    race.age && { id: "age", label: "Age" },
    race.traits && race.traits.length > 0 && { id: "traits", label: "Traits" },
  ].filter(Boolean) as Array<{ id: string; label: string }>;

  return (
    <div className="content-wrap">
      <div className="content">
        <div className="content__main">
          <Hero
            name={race.name}
            backgroundImage={backgroundImageUrl}
            breadcrumbs={breadcrumbs}
          />
          <div className="wysiwyg">
            {race.introduction && (
              <div
                id="introduction"
                className="race-introduction"
                dangerouslySetInnerHTML={{ __html: race.introduction }}
              />
            )}
            <Heading size="medium" id="race-features">
              Race Features
            </Heading>
            {race.size && (
              <div className="text-lg">
                <p>{race.size}</p>
              </div>
            )}
            {race.alignment && (
              <p>
                <strong>Alignment:</strong> {race.alignment.value}
              </p>
            )}
            {hasSpeedData && (
              <div className="race-speeds" id="speeds">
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
            {race.age && (
              <div className="race-age" id="age">
                <p>
                  <strong>Age:</strong> {race.age} years
                </p>
              </div>
            )}
            {race.traits && race.traits.length > 0 && (
              <div className="race-traits" id="traits">
                <h3>{race.name} Traits</h3>
                {race.traits.map((trait, index) => (
                  <div key={trait.id || index} className="trait-item">
                    <Card>
                      <h4>{trait.name}</h4>
                      {trait.description && (
                        <div
                          className="trait-description"
                          dangerouslySetInnerHTML={{
                            __html: trait.description,
                          }}
                        />
                      )}
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <EntitySidebar
          entityName={race.name}
          galleryImageUrls={galleryImageUrls}
          characterSheets={race.characterSheets}
          category="races"
          navItems={navItems}
        />
      </div>
    </div>
  );
};

export default Race;
