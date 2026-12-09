import React from "react";
import { Link } from "react-router-dom";
import { RaceType } from "@mod20/types";
import { useEntityImages } from "../../hooks/useImages";
import { htmlToText } from "../../utils/htmlUtils";
import "./RaceCard.scss";

const INTRO_LENGTH = 150;

interface RaceCardProps {
  race: RaceType;
  systemSlug: string;
  subraces?: RaceType[]; // Listed as links under the card
}

/**
 * A linked card for a race: its first gallery image, name and the start of
 * its introduction.
 */
export const RaceCard: React.FC<RaceCardProps> = ({ race, systemSlug, subraces = [] }) => {
  const { galleryImageUrls } = useEntityImages(race);
  const image = galleryImageUrls[0];
  const intro = htmlToText(race.introduction);

  return (
    <div className="race-card">
      <Link to={`/systems/${systemSlug}/races/${race.slug}`} className="race-card__link">
        {image && <img src={image} alt="" className="race-card__image" />}
        <h3 className="race-card__title">{race.name}</h3>
        {intro && (
          <p className="race-card__intro">
            {intro.length > INTRO_LENGTH ? `${intro.slice(0, INTRO_LENGTH)}...` : intro}
          </p>
        )}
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
