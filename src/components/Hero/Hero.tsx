import "./Hero.scss";
import { Button } from "@mds/ui";
import IconPlaySmall from "../IconPlaySmall/IconPlaySmall";
import IconVerticalDotsSmall from "../IconVerticalDotsSmall/IconVerticalDotsSmall";

interface HeroProps {
  name: string;
  backgroundImage?: string;
  hideSpeaker?: boolean;
  hideMenu?: boolean;
}

const Hero: React.FC<HeroProps> = ({
  name,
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
          {showActions && (
            <div className="hero__actions">
              {!hideSpeaker && (
                <Button
                  type="button"
                  onClick={handleSpeak}
                  aria-label="Speak title"
                  size="s"
                  variant="secondary"
                  trailingIcon={<IconPlaySmall />}
                >
                  listen
                </Button>
              )}
              {!hideMenu && (
                <Button
                  type="button"
                  onClick={() => console.log("settings")}
                  aria-label="Open settings"
                  size="s"
                  variant="secondary"
                  trailingIcon={<IconVerticalDotsSmall />}
                >
                  settings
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
