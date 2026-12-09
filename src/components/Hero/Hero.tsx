import "./Hero.scss";
import Button from "../Button/Button";
import IconPlaySmall from "../IconPlaySmall/IconPlaySmall";
import IconVerticalDotsSmall from "../IconVerticalDotsSmall/IconVerticalDotsSmall";

interface HeroProps {
  name: string;
  subtitle?: React.ReactNode; // A line under the name, e.g. "Subrace of Cyborg"
  backgroundImage?: string;
  hideSpeaker?: boolean;
  hideMenu?: boolean;
}

const Hero: React.FC<HeroProps> = ({
  name,
  subtitle,
  backgroundImage,
  hideSpeaker = false,
  hideMenu = false,
}) => {
  const handleSpeak = () => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(name);
      window.speechSynthesis.speak(utterance);
    }
  };

  const showActions = !hideSpeaker || !hideMenu;

  return (
    <div className="hero">
      {backgroundImage && (
        <img src={backgroundImage} alt="" className="hero__background-image" />
      )}
      <div className="hero__content">
        <div className="hero__title-wrapper">
          <h1 className="hero__title">{name}</h1>
          {subtitle && <p className="hero__subtitle">{subtitle}</p>}
          {showActions && (
            <div className="hero__actions">
              {!hideSpeaker && (
                <Button
                  type="button"
                  onClick={handleSpeak}
                  className="button"
                  aria-label="Speak title"
                  size="sm"
                  variant="secondary"
                >
                  listen
                  <IconPlaySmall />
                </Button>
              )}
              {!hideMenu && (
                <Button
                  type="button"
                  onClick={() => console.log("settings")}
                  className="button"
                  aria-label="Open settings"
                  size="sm"
                  variant="secondary"
                >
                  settings
                  <IconVerticalDotsSmall />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Hero;
