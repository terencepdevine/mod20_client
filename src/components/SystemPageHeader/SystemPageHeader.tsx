import { Button, IconDownload, Search, SystemHeader } from "@mds/ui";
import { useSystem } from "../../hooks/useProvider";
import { useImages, useImageHelpers } from "../../hooks/useImages";

// The current system's header: name, thumbnail, search and downloads
const SystemPageHeader: React.FC = () => {
  const { data: system } = useSystem();
  const { data: allImages = [] } = useImages({ systemId: system?.id });
  const { getThumbnailImageUrl } = useImageHelpers(allImages);

  const thumbnailUrl = system?.introduction?.thumbnailImageId
    ? getThumbnailImageUrl(system.introduction.thumbnailImageId)
    : undefined;

  return (
    <SystemHeader
      name={system?.name}
      thumbnailSrc={thumbnailUrl}
      search={<Search placeholder="Search System" />}
      actions={
        <Button variant="secondary" trailingIcon={<IconDownload />}>
          Downloads
        </Button>
      }
    />
  );
};

export default SystemPageHeader;
