import React from "react";
import { FeatureChoiceType, RoleColumn } from "@mod20/types";

import { FeatGrantText } from "../FeatGrantText";
import { PowerGrantText } from "../PowerGrantText";
import { formatChoiceHeading, formatChoiceOptionDetails } from "../../utils/featureUtils";
import { formatProficiencyGrant } from "../../utils/proficiencyUtils";
import "./ChoiceList.scss";

interface ChoiceListProps {
  choices: FeatureChoiceType[];
  systemSlug: string; // For feat and power links
  columns: Pick<RoleColumn, "id" | "name">[]; // Column counts (none for races)
  featLabels: { singular: string; plural: string }; // What the system calls feats
}

/**
 * A feature's or race trait's choices: "Choose 1 Divine Order:", then each
 * option with its level and prerequisite, its description, and what picking
 * it grants (proficiencies, feats, powers)
 */
export const ChoiceList: React.FC<ChoiceListProps> = ({ choices, systemSlug, columns, featLabels }) => (
  <>
    {choices.map((choice) => (
      <div key={choice.id} className="choice-list">
        <p className="text-m--bold">{formatChoiceHeading(choice, columns)}</p>
        <ul className="choice-list__options">
          {choice.options.map((option) => {
            const details = formatChoiceOptionDetails(option);
            return (
              <li key={option.id}>
                <strong>{option.name}</strong>
                {details.length > 0 && <span className="choice-list__details text-s"> ({details.join(". ")})</span>}
                {option.description && <div dangerouslySetInnerHTML={{ __html: option.description }} />}
                {option.proficiencies.length > 0 && (
                  <p className="choice-list__grant text-s">
                    Proficiencies: {option.proficiencies.map(formatProficiencyGrant).join("; ")}
                  </p>
                )}
                {option.featGrants.map((grant, index) => (
                  <p key={index} className="choice-list__grant text-s">
                    <FeatGrantText grant={grant} systemSlug={systemSlug} columns={columns} featLabels={featLabels} />
                  </p>
                ))}
                {option.powerGrants.map((grant, index) => (
                  <div key={index} className="choice-list__grant text-s">
                    <PowerGrantText grant={grant} systemSlug={systemSlug} columns={columns} />
                  </div>
                ))}
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </>
);
