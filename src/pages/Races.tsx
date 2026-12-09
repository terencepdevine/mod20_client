import { useParams, Link, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { SystemProvider } from "../provider/SystemProvider";
import { useSystem } from "../hooks/useProvider";
import { useEntityImages } from "../hooks/useImages";
import Hero from "../components/Hero/Hero";
import Loading from "../components/Loading/Loading";
import { RaceType } from "@mod20/types";
import { BreadcrumbItem } from "../components/Breadcrumbs/Breadcrumbs";
import { groupRacesWithSubraces } from "../utils/raceUtils";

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
  const { data: system, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);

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

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: system?.name || "System",
      href: `/systems/${system?.slug}`,
    },
    {
      label: "Races",
    },
  ];

  // Base races, each with its subraces under it
  const groupedRaces = groupRacesWithSubraces(system.character?.races ?? []);

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div className="content">
        <div className="content__main-wrapper">
          <Hero
            name="Races"
            backgroundImage={systemBackgroundUrl}
            breadcrumbs={breadcrumbs}
            hideSpeaker
            hideMenu
          />
          <div className="content__main wysiwyg">
            <div className="races-grid">
              {groupedRaces.map(({ race, subraces }) => (
                <RaceCard
                  key={race.id}
                  race={race}
                  subraces={subraces}
                  systemSlug={system.slug}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="content__sidebar">
          <div className="nav-page-wrap">
            <nav className="nav-page">
              <h4 className="nav-page__heading">Available Races</h4>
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

interface RaceCardProps {
  race: RaceType;
  subraces: RaceType[];
  systemSlug: string;
}

const RaceCard: React.FC<RaceCardProps> = ({ race, subraces, systemSlug }) => {
  return (
    <div className="race-card">
      <Link to={`/systems/${systemSlug}/races/${race.slug}`}>
        <div className="race-card__hero">
          <h3 className="race-card__title">{race.name}</h3>
        </div>
        {race.introduction && (
          <div className="race-card__content">
            <div
              className="race-card__intro"
              dangerouslySetInnerHTML={{
                __html:
                  race.introduction.substring(0, 150) +
                  (race.introduction.length > 150 ? "..." : ""),
              }}
            />
          </div>
        )}
      </Link>
      {subraces.length > 0 && (
        <ul className="race-card__subraces">
          {subraces.map((subrace) => (
            <li key={subrace.id}>
              <Link to={`/systems/${systemSlug}/races/${subrace.slug}`}>
                {subrace.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Races;
