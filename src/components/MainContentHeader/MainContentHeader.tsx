import Button from "../Button/Button";
import Search from "../Search/Search";
import { useSystem } from "../../hooks/useProvider";
import { useImages, useImageHelpers } from "../../hooks/useImages";
import "./MainContentHeader.scss";
import IconDownload from "../IconDownload/IconDownload";

const MainContentHeader: React.FC = () => {
  const { data: system } = useSystem();
  const { data: allImages = [] } = useImages({ systemId: system?.id });
  const { getThumbnailImageUrl } = useImageHelpers(allImages);

  const thumbnailUrl = system?.introduction?.thumbnailImageId
    ? getThumbnailImageUrl(system.introduction.thumbnailImageId)
    : undefined;

  return (
    <header className="main-content-header">
      <div className="main-content-header__title">
        {thumbnailUrl && (
          <img
            src={thumbnailUrl}
            alt={system?.name}
            className="main-content-header__thumbnail"
          />
        )}
        <span className="main-content-header__name">{system?.name}</span>
      </div>
      <div className="main-content-header__search">
        <Search />
      </div>
      <div className="main-content-header__links">
        <Button type="button" variant="secondary">
          Downloads
          <IconDownload />
        </Button>
      </div>
    </header>
  );
};

export default MainContentHeader;
