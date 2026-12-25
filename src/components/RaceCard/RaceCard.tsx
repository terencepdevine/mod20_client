import React from "react";
import { Link } from "react-router-dom";
import { RaceListSummary } from "@mod20/types";
import { useEntityImages } from "../../hooks/useImages";
import { formatRaceSummary } from "../../utils/listSummaryText";
import "./RaceCard.scss";

interface RaceCardProps {
  race: RaceListSummary;
  systemSlug: string;
  systemId: string; // The media library the race's image is in
  subraces?: RaceListSummary[]; // Listed as links under the card
}

/**
 * A linked card for a race: its first gallery image, name, creature type and
 * sizes.
 */
export const RaceCard: React.FC<RaceCardProps> = ({ race, systemSlug, systemId, subraces = [] }) => {
  const { galleryImageUrls } = useEntityImages({
    system: systemId,
    images: race.imageId ? [{ imageId: race.imageId, orderby: 0 }] : [],
  });
  const image = galleryImageUrls[0];

  return (
    <div className="race-card">
      <Link to={`/systems/${systemSlug}/races/${race.slug}`} className="race-card__link">
        {image && <img src={image} alt="" className="race-card__image" />}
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
