import {
  SpeakerWaveIcon,
  EllipsisVerticalIcon,
} from "@heroicons/react/24/solid";
import Breadcrumbs, { BreadcrumbItem } from "../Breadcrumbs/Breadcrumbs";
import "./Hero.scss";

interface HeroProps {
  name: string;
  backgroundImage?: string;
  breadcrumbs?: BreadcrumbItem[];
}

const Hero: React.FC<HeroProps> = ({ name, backgroundImage, breadcrumbs }) => {
  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(name);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="hero">
      {backgroundImage && (
        <img src={backgroundImage} alt="" className="hero__background-image" />
      )}
      <div className="hero__content">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <div className="hero__title-wrapper">
          <h1 className="hero__title">{name}</h1>
          <div className="hero__actions">
            <button
              onClick={handleSpeak}
              className="hero__icon-button"
              aria-label="Speak title"
            >
              <SpeakerWaveIcon className="hero__icon hero__icon--speaker" />
            </button>
            <EllipsisVerticalIcon className="hero__icon hero__icon--menu" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
