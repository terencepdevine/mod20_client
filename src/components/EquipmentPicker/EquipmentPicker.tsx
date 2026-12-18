import React, { useState } from "react";
import { EquipmentKind, EquipmentSummary } from "@mod20/types";
import { Search } from "@mds/ui";

import { EQUIPMENT_KIND_LABELS, matchesSearch } from "../../utils/equipmentUtils";
import "./EquipmentPicker.scss";

const MAX_RESULTS = 8;

interface EquipmentPickerProps {
  items: EquipmentSummary[];
  // Items that can't be picked (already chosen, the item itself)
  excludeIds: string[];
  // Types that can be picked; all when left out
  kinds?: readonly EquipmentKind[];
  placeholder: string;
  onPick: (item: EquipmentSummary) => void;
}

/**
 * Finds an item of the system by name and picks it: matches show while
 * typing, and picking one clears the search
 */
export const EquipmentPicker: React.FC<EquipmentPickerProps> = ({
  items,
  excludeIds,
  kinds,
  placeholder,
  onPick,
}) => {
  const [search, setSearch] = useState("");
  const results = search.trim()
    ? items
        .filter(
          (item) =>
            !excludeIds.includes(item.id) &&
            (!kinds || kinds.includes(item.type)) &&
            matchesSearch(item, search),
        )
        .slice(0, MAX_RESULTS)
    : [];

  const pick = (item: EquipmentSummary) => {
    onPick(item);
    setSearch("");
  };

  return (
    <div className="equipment-picker">
      <Search
        placeholder={placeholder}
        shortcut={false}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        // Enter picks the first match instead of submitting the form
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          if (results[0]) pick(results[0]);
        }}
      />
      {search.trim() && (
        <ul className="equipment-picker__results">
          {results.length === 0 && (
            <li className="equipment-picker__empty text-s">No matching items</li>
          )}
          {results.map((item) => (
            <li key={item.id}>
              <button type="button" className="equipment-picker__result text-s" onClick={() => pick(item)}>
                {item.name}
                <span className="equipment-picker__type">{EQUIPMENT_KIND_LABELS[item.type]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
