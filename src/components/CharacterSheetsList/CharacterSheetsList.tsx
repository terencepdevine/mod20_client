import React from "react";
import { DownloadableFileType } from "@mod20/types";
import { DocumentArrowDownIcon } from "@heroicons/react/20/solid";
import { ArrowDownTrayIcon } from "@heroicons/react/16/solid";
import { getPdfUrl } from "../../utils/imageUtils";
import Accordion from "../Accordion/Accordion";
import Card from "../Card/Card";
import "./CharacterSheetsList.scss";

interface CharacterSheetsListProps {
  sheets: DownloadableFileType[];
  category?: "roles" | "races" | "systems";
}

export const CharacterSheetsList: React.FC<CharacterSheetsListProps> = ({
  sheets,
  category = "roles",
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
      <Card>
        <ul className="character-sheets-list">
          {sortedSheets.map((sheet, index) => (
            <li key={index} className="character-sheets-list__item">
              <a
                href={getPdfUrl(sheet.fileId, category)}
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
      </Card>
    </Accordion>
  );
};

export default CharacterSheetsList;
