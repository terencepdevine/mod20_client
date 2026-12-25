import { useParams, Link, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { SystemProvider } from "../provider/SystemProvider";
import { useSystem } from "../hooks/useProvider";
import { useEntityImages } from "../hooks/useImages";
import { useRaces } from "../hooks/useRaces";
import Hero from "../components/Hero/Hero";
import Loading from "../components/Loading/Loading";
import { RaceCard } from "../components/RaceCard";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";
import { groupRacesWithSubraces } from "../utils/raceUtils";
import { getRaceLabel } from "../utils/systemLabels";

const Races: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) {
    return <h1>Error: Missing system slug</h1>;
  }

  return (
    <SystemProvider systemSlug={systemSlug}>
      <RacesContent />
    </SystemProvider>
  );
};

const RacesContent: React.FC = () => {
  const navigation = useNavigation();
  const { systemSlug } = useParams();
  const { data: system, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);
  const { data: races = [] } = useRaces(systemSlug as string);

  // Show loading during navigation
  if (navigation.state === "loading" || !system) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  if (isError && error !== null)
    return <h1>Error: {error.message || "Something went wrong"}</h1>;

  // What this system calls races ("Races", "Species", ...)
  const racesLabel = getRaceLabel(system, { plural: true });

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: system?.name || "System",
      href: `/systems/${system?.slug}`,
    },
    {
      label: racesLabel,
    },
  ];

  // Base races, each with its subraces under it
  const groupedRaces = groupRacesWithSubraces(races);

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
          <Hero
            name={racesLabel}
            backgroundImage={systemBackgroundUrl}
            hideSpeaker
            hideMenu
          />
          <div className="content__main wysiwyg">
            <div className="race-card-grid">
              {groupedRaces.map(({ race, subraces }) => (
                <RaceCard
                  key={race.id}
                  race={race}
                  subraces={subraces}
                  systemSlug={system.slug}
                  systemId={system.id}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="content__sidebar">
          <div className="nav-page-wrap">
            <nav className="nav-page">
              <h4 className="nav-page__heading">Available {racesLabel}</h4>
              <ul className="nav-page__list">
                {groupedRaces.map(({ race, subraces }) => (
                  <li key={race.id} className="nav-page__item">
                    <Link
                      to={`/systems/${system.slug}/races/${race.slug}`}
                      className="nav-page__link"
                    >
                      {race.name}
                    </Link>
                    {subraces.length > 0 && (
                      <ul className="nav-page__list nav-page__list--nested">
                        {subraces.map((subrace) => (
                          <li key={subrace.id} className="nav-page__item">
                            <Link
                              to={`/systems/${system.slug}/races/${subrace.slug}`}
                              className="nav-page__link"
                            >
                              {subrace.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Races;
