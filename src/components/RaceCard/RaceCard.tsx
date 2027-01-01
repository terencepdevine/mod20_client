import React from "react";
import { Link } from "react-router-dom";
import { RaceListSummary } from "@mod20/types";
import { cardSrcSet, imageDimensions, imageSrc } from "../../utils/mediaImages";
import { formatRaceSummary } from "../../utils/listSummaryText";
import "./RaceCard.scss";

interface RaceCardProps {
  race: RaceListSummary;
  systemSlug: string;
  subraces?: RaceListSummary[]; // Listed as links under the card
}

/**
 * A linked card for a race: its first gallery image, name, creature type and
 * sizes.
 */
export const RaceCard: React.FC<RaceCardProps> = ({ race, systemSlug, subraces = [] }) => {
  const { image } = race;

  return (
    <div className="race-card">
      <Link to={`/systems/${systemSlug}/races/${race.slug}`} className="race-card__link">
        {/* The thumbnail, or large where the card shows wider than it; decoration beside the name unless it has alt text */}
        {image && (
          <img
            src={imageSrc(image, "thumbnail")}
            srcSet={cardSrcSet(image)}
            sizes="auto, (max-width: 480px) 100vw, 400px"
            {...imageDimensions(image, "thumbnail")}
            alt={image.alt}
            loading="lazy"
            className="race-card__image"
          />
        )}
        <h3 className="race-card__title">{race.name}</h3>
        <p className="race-card__intro">{formatRaceSummary(race)}</p>
      </Link>
      {subraces.length > 0 && (
        <ul className="race-card__subraces">
          {subraces.map((subrace) => (
            <li key={subrace.id}>
              <Link to={`/systems/${systemSlug}/races/${subrace.slug}`}>{subrace.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
