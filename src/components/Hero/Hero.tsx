import "./Hero.scss";
import { MediaImage } from "@mod20/types";
import { ButtonGroup, ButtonGroupItem, IconEllipsisVertical, IconPlay } from "@mds/ui";
import { imageDimensions, imageSrc } from "../../utils/mediaImages";

interface HeroProps {
  name: string;
  // Shown at its hero size (1920 x 530) behind the title
  backgroundImage?: MediaImage;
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
        // At the top of the page, so loaded straight away; decoration unless it has alt text
        <img
          src={imageSrc(backgroundImage, "hero")}
          {...imageDimensions(backgroundImage, "hero")}
          alt={backgroundImage.alt}
          className="hero__background-image"
        />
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
