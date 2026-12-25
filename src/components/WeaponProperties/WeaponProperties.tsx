import React from "react";
import { EquipmentSummary, ListItemRef, WeaponPropertyEntry } from "@mod20/types";
import { RulesTerm } from "../RulesTerm";
import { formatPropertyDetails } from "../../utils/equipmentUtils";

// A property with its rules, when known (a list row has only the name)
type Property = ListItemRef & { description?: string };

interface WeaponPropertiesProps {
  properties: WeaponPropertyEntry<Property, EquipmentSummary>[];
  distanceUnit: string;
  // Where each property's rules are on the page; tooltips without it
  rulesHref?: (property: Property) => string | undefined;
}

/**
 * A weapon's properties as 5e writes them, each leading to its rules:
 * "Ammunition (Range 80/320 ft; Arrows), Heavy, Two-Handed"
 */
export const WeaponProperties: React.FC<WeaponPropertiesProps> = ({ properties, distanceUnit, rulesHref }) => {
  if (properties.length === 0) return <>—</>;

  return (
    <>
      {properties.map((entry, index) => {
        const details = formatPropertyDetails(entry, distanceUnit);
        return (
          <React.Fragment key={entry.property.id}>
            {index > 0 && ", "}
            <RulesTerm
              name={entry.property.name}
              description={entry.property.description}
              href={rulesHref?.(entry.property)}
            />
            {details && ` (${details})`}
          </React.Fragment>
        );
      })}
    </>
  );
};
