import React from "react";
import { DownloadableFileType } from "@mod20/types";
import { DocumentArrowDownIcon } from "@heroicons/react/20/solid";
import { ArrowDownTrayIcon } from "@heroicons/react/16/solid";
import { getPdfUrl } from "../../utils/imageUtils";
import Accordion from "../Accordion/Accordion";
import "./CharacterSheetsList.scss";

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
      icon={DocumentArrowDownIcon}
      defaultExpanded={true}
    >
      <div>
        <ul className="character-sheets-list">
          {sortedSheets.map((sheet, index) => (
            <li key={index} className="character-sheets-list__item">
              <a
                href={getPdfUrl(sheet.fileId)}
                target="_blank"
                rel="noopener noreferrer"
                className="character-sheets-list__link"
              >
                <ArrowDownTrayIcon className="character-sheets-list__icon" />
                <span className="character-sheets-list__name">
                  {sheet.name}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Accordion>
  );
};

export default CharacterSheetsList;
