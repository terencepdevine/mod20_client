import React from "react";
import { Link } from "react-router-dom";
import { PowerSystemSummary } from "@mod20/types";

import { useCastingLabels } from "../../hooks/useCastingLabels";
import { PowerRow } from "../../utils/powerList";
import "./PowerList.scss";

interface PowerListProps {
  title: string; // "Wizard Spells List"
  powerSystem: PowerSystemSummary;
  powers: PowerRow[]; // The list's, by tier then name
  linkTo: (power: PowerRow) => string; // The public page, or the admin editor
  emptyText?: string;
  children?: React.ReactNode; // Extra actions (admin: add powers)
}

/**
 * A role's or subrole's power list, grouped by tier and linked: "Cantrips:
 * Fire Bolt, Light", "Level 1 Spells: Shield". Worded by the power system's
 * labels.
 */
export const PowerList: React.FC<PowerListProps> = ({ title, powerSystem, powers, linkTo, emptyText, children }) => {
  const words = useCastingLabels(powerSystem);
  const tiers = [...new Set(powers.map((power) => power.tier))].sort((a, b) => a - b);

  return (
    <section className="power-list">
      <h3 className="power-list__title">{title}</h3>
      {tiers.length === 0 && <p className="power-list__empty">{emptyText ?? `No ${words.lower(words.powers)} yet.`}</p>}
      {tiers.map((tier) => (
        <div key={tier} className="power-list__tier">
          <h4 className="power-list__tier-name">
            {tier === 0 ? words.tierZeroPlural : `${words.tierName(tier)} ${words.powers}`}
          </h4>
          <p className="power-list__powers">
            {powers
              .filter((power) => power.tier === tier)
              .map((power, index) => (
                <React.Fragment key={power.id}>
                  {index > 0 && ", "}
                  <Link to={linkTo(power)}>{power.name}</Link>
                </React.Fragment>
              ))}
          </p>
        </div>
      ))}
      {children}
    </section>
  );
};
