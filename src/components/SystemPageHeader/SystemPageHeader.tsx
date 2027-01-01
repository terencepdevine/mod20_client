import { Button, IconDownload, Search, SystemHeader } from "@mds/ui";
import { useSystem } from "../../hooks/useProvider";
import { imageSrc } from "../../utils/mediaImages";

// The current system's header: name, thumbnail, search and downloads
const SystemPageHeader: React.FC = () => {
  const { data: system } = useSystem();
  // Shown at 48 x 48
  const thumbnail = system?.introduction?.thumbnailImage;
  const thumbnailUrl = thumbnail ? imageSrc(thumbnail, "thumbnail") : undefined;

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
