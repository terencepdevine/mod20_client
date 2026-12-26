import React, { useState } from "react";
import { SystemListItemType, SystemUnit } from "@mod20/types";
import { hasText, htmlToText } from "../../utils/htmlUtils";
import {
  ResolvedRace,
  formatDefenses,
  formatProficiencies,
  formatSenses,
  formatSize,
  formatSpeed,
} from "../../utils/raceDisplay";
import { useLabel } from "../../hooks/useLabel";
import "./RaceStatBlock.scss";

interface RaceStatBlockProps {
  id: string; // Page anchor
  race: ResolvedRace; // Subrace inheritance already applied
  distanceUnit: SystemUnit; // The system's, for the size's space
}

interface SenseToggleProps {
  sense: SystemListItemType;
  detail: string; // "60 ft (note)"
}

// A sense name that shows the sense's shared rules below it. Escape closes.
const SenseToggle: React.FC<SenseToggleProps> = ({ sense, detail }) => {
  const [open, setOpen] = useState(false);
  const rulesId = `sense-rules-${sense.id}`;

  if (!hasText(sense.description)) {
    return (
      <div className="race-stat-block__sense">
        {sense.name} {detail}
      </div>
    );
  }

  return (
    <div className="race-stat-block__sense">
      <button
        type="button"
        className="race-stat-block__sense-toggle"
        aria-expanded={open}
        aria-controls={rulesId}
        onClick={() => setOpen((isOpen) => !isOpen)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        {sense.name}
      </button>{" "}
      {detail}
      <div
        id={rulesId}
        className="race-stat-block__rules"
        hidden={!open}
        dangerouslySetInnerHTML={{ __html: sense.description ?? "" }}
      />
    </div>
  );
};

/**
 * A race's rules at a glance (2024 style): a titled card of label / value
 * rows. Each row shows only when the race has that data; with no rows, the
 * block isn't shown.
 */
export const RaceStatBlock: React.FC<RaceStatBlockProps> = ({ id, race, distanceUnit }) => {
  const titleId = `${id}-title`;
  const size = formatSize(race.size, distanceUnit);
  const speed = formatSpeed(race.movement);
  const senses = formatSenses(race);
  const label = useLabel();
  const defenses = formatDefenses(race, label("condition"));
  const proficiencies = formatProficiencies([...race.parentTraits, ...race.traits]);

  const rows: Array<{ label: string; value: React.ReactNode }> = [
    { label: "Creature Type", value: race.creatureType?.name },
    {
      label: "Size",
      value: (size.options || size.description) && (
        <>
          {size.options}
          {size.space && (
            <span className="race-stat-block__note">Space: {size.space}</span>
          )}
          {size.description && (
            <span className="race-stat-block__note">{size.description}</span>
          )}
        </>
      ),
    },
    { label: "Speed", value: speed },
    {
      label: "Senses",
      // One sense per line; a name with rules opens them below
      value:
        senses.length > 0 &&
        senses.map(({ sense, detail }) => (
          <SenseToggle key={sense.id} sense={sense} detail={detail} />
        )),
    },
    ...defenses.map(({ label, items }) => ({
      label,
      value: items.map(({ item, note }, index) => (
        <React.Fragment key={item.id}>
          {index > 0 && ", "}
          {/* The item's rules (e.g. a condition's) show on hover */}
          <span title={htmlToText(item.description) || undefined}>{item.name}</span>
          {note && ` (${note})`}
        </React.Fragment>
      )),
    })),
    { label: "Proficiencies", value: proficiencies.join("; ") },
  ].filter(({ value }) => !!value);

  if (rows.length === 0) return null;

  return (
    <section className="race-stat-block" id={id} aria-labelledby={titleId}>
      <h2 className="race-stat-block__title" id={titleId}>
        {race.name} Traits
      </h2>
      <dl className="race-stat-block__rows">
        {rows.map(({ label, value }) => (
          <div key={label} className="race-stat-block__row">
            <dt className="race-stat-block__label">{label}</dt>
            <dd className="race-stat-block__value">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
