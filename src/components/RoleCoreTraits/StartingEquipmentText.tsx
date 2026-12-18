import React from "react";
import { Link } from "react-router-dom";
import { StartingEquipmentOption, EquipmentSummary, StartingEquipmentType, SystemGameplay } from "@mod20/types";
import { formatPrice } from "../../utils/currency";

interface StartingEquipmentTextProps {
  startingEquipment: StartingEquipmentType;
  systemSlug: string;
  gameplay: Pick<SystemGameplay, "currencies" | "displayCurrency">;
}

// Parts joined as 5e writes lists: "A", "A and B", "A, B and C" (or "or")
const joinParts = (parts: React.ReactNode[], conjunction: "and" | "or"): React.ReactNode =>
  parts.map((part, index) => (
    <React.Fragment key={index}>
      {index > 0 && (index === parts.length - 1 ? ` ${conjunction} ` : ", ")}
      {part}
    </React.Fragment>
  ));

/**
 * Starting equipment as 5e writes it, with item names linking to their
 * pages: "Choose A or B: (A) Chain Mail, Greatsword, 8 × Javelin and 4 GP;
 * or (B) 155 GP". A single option is just its contents.
 */
export const StartingEquipmentText: React.FC<StartingEquipmentTextProps> = ({
  startingEquipment,
  systemSlug,
  gameplay,
}) => {
  const { options, note } = startingEquipment;

  const contents = (option: StartingEquipmentOption<EquipmentSummary>) =>
    joinParts(
      [
        ...option.items.map((entry) => (
          <>
            {entry.quantity > 1 && `${entry.quantity} × `}
            <Link to={`/systems/${systemSlug}/equipment/${entry.item.slug}`}>{entry.item.name}</Link>
          </>
        )),
        ...(option.money ? [formatPrice(option.money, gameplay)] : []),
      ],
      "and",
    );

  return (
    <>
      {options.length === 1 ? (
        contents(options[0])
      ) : (
        <>
          Choose {joinParts(options.map((option) => option.label), "or")}:{" "}
          {options.map((option, index) => (
            <React.Fragment key={option.id}>
              {index > 0 && (index === options.length - 1 ? "; or " : "; ")}({option.label}) {contents(option)}
            </React.Fragment>
          ))}
        </>
      )}
      {note && ` ${note}`}
    </>
  );
};
