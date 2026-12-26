import "./Hero.scss";
import { ButtonGroup, ButtonGroupItem, IconEllipsisVertical, IconPlay } from "@mds/ui";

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
          <h1 className="hero__title heading-2xl">{name}</h1>
          {showActions && (
            <div className="hero__actions">
              <ButtonGroup aria-label="Page actions">
                {!hideSpeaker && (
                  <ButtonGroupItem
                    onClick={handleSpeak}
                    trailingIcon={<IconPlay size="sm" />}
                  >
                    listen
                  </ButtonGroupItem>
                )}
                {!hideMenu && (
                  <ButtonGroupItem
                    onClick={() => console.log("settings")}
                    trailingIcon={<IconEllipsisVertical size="sm" />}
                  >
                    settings
                  </ButtonGroupItem>
                )}
              </ButtonGroup>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Hero;
