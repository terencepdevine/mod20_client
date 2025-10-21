import { useParams, Link } from "react-router-dom";
import { SystemProvider } from "../provider/SystemProvider";
import { useSystem } from "../hooks/useProvider";
import { useEntityImages } from "../hooks/useImages";
import Hero from "../components/Hero/Hero";
import { RaceType } from "@mod20/types";
import { BreadcrumbItem } from "../components/Breadcrumbs/Breadcrumbs";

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
  const { data: system, isPending, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);

  if (isPending) return <h1>Loading...</h1>;
  if (isError && error !== null)
    return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (!system) {
    return <div>Error: System is missing.</div>;
  }

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: system?.name || "System",
      href: `/systems/${system?.slug}`,
    },
    {
      label: "Races",
    },
  ];

  return (
    <div className="content-wrap">
      <div className="content">
        <div className="content__main">
          <Hero
            name="Races"
            backgroundImage={systemBackgroundUrl}
            breadcrumbs={breadcrumbs}
          />
          <div className="wysiwyg">
            <div className="races-grid">
              {system.character?.races?.map((race: RaceType) => (
                <RaceCard
                  key={race.id}
                  race={race}
                  systemSlug={system.slug}
                  systemBackgroundUrl={systemBackgroundUrl}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="content__sidebar">
          <div className="nav-page-wrap">
            <nav className="nav-page">
              <h4>Available Races</h4>
              <ul className="nav-page__list">
                {system.character?.races?.map((race: RaceType) => (
                  <li key={race.id} className="nav-page__item">
                    <Link
                      to={`/systems/${system.slug}/races/${race.slug}`}
                      className="nav-page__link"
                    >
                      {race.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RaceCardProps {
  race: RaceType;
  systemSlug: string;
  systemBackgroundUrl?: string;
}

const RaceCard: React.FC<RaceCardProps> = ({
  race,
  systemSlug,
  systemBackgroundUrl,
}) => {
  const { backgroundImageUrl: raceBackgroundUrl } = useEntityImages(race);
  const backgroundImageUrl = raceBackgroundUrl || systemBackgroundUrl;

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
    </div>
  );
};

export default Races;
