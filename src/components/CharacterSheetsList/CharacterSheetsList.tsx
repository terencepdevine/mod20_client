import React from "react";
import { DownloadableFileType } from "@mod20/types";
import { DocumentArrowDownIcon } from "@heroicons/react/20/solid";
import { Accordion, AccordionItem, IconDownload } from "@mds/ui";
import { getSheetUrl } from "../../utils/mediaImages";

interface CharacterSheetsListProps {
  sheets: DownloadableFileType[];
}

export const CharacterSheetsList: React.FC<CharacterSheetsListProps> = ({
  sheets,
}) => {
  if (!sheets || sheets.length === 0) return null;

  const sortedSheets = [...sheets].sort((a, b) => a.orderby - b.orderby);

  return (
    <Accordion
      heading="Character Sheets"
      subheading="PDF Downloads"
      icon={<DocumentArrowDownIcon />}
      defaultOpen
    >
      {sortedSheets.map((sheet) => (
        <AccordionItem
          key={sheet.mediaId ?? sheet.fileId ?? sheet.name}
          href={getSheetUrl(sheet)}
          target="_blank"
          rel="noopener noreferrer"
          icon={<IconDownload />}
        >
          {sheet.name}
        </AccordionItem>
      ))}
    </Accordion>
  );
};

export default CharacterSheetsList;
