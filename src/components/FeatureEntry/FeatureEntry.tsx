import React from "react";
import { Link } from "react-router-dom";
import {
  FeatureType,
  FeatureWeaponMasteryType,
  RoleColumn,
} from "@mod20/types";

import { FeatGrantText } from "../FeatGrantText";
import { Heading } from "../Heading";
import { PowerGrantText } from "../PowerGrantText";
import { useSystem } from "../../hooks/useProvider";
import { getFeatLabel } from "../../utils/systemLabels";
import {
  formatChoiceHeading,
  formatChoiceOptionDetails,
  formatFeatureUses,
  formatWeaponMasteryCount,
  formatWeaponMasteryWeapons,
} from "../../utils/featureUtils";
import { formatProficiencyGrant } from "../../utils/proficiencyUtils";
import "./FeatureEntry.scss";

interface FeatureEntryProps {
  feature: FeatureType;
  // The role's columns, which column amounts (uses, choice counts) name
  columns: Pick<RoleColumn, "id" | "name">[];
  systemSlug: string; // For links to the system's equipment
}

/**
 * The equipment index showing the weapons Weapon Mastery covers (its
 * categories, melee or ranged), with their masteries
 */
const weaponMasteryHref = (
  systemSlug: string,
  weaponMastery: FeatureWeaponMasteryType,
): string => {
  const params = new URLSearchParams({ type: "weapon" });
  weaponMastery.categories.forEach((category) =>
    params.append("category", category.id),
  );
  if (weaponMastery.kind) params.set("kind", weaponMastery.kind);
  return `/systems/${systemSlug}/equipment?${params.toString()}`;
};

/**
 * One role, subrole or feat feature on a public page: "Level 3: Name" (just
 * the name for a feat's, which have no level), its uses,
 * the proficiencies it grants, the Weapon Mastery and feats it grants, its description
 * and its choices with their options. The heading's id ("feature-<id>") is
 * the page nav's anchor.
 */
export const FeatureEntry: React.FC<FeatureEntryProps> = ({
  feature,
  columns,
  systemSlug,
}) => {
  const { data: system } = useSystem();
  const featLabels = {
    singular: getFeatLabel(system, { lowercase: true }),
    plural: getFeatLabel(system, { plural: true, lowercase: true }),
  };

  return (
    <section className="feature-entry">
      <Heading size="medium" id={`feature-${feature.id}`}>
        {feature.level !== undefined
          ? `Level ${feature.level}: ${feature.name}`
          : feature.name}
      </Heading>
      {feature.uses && (
        <p className="feature-entry__meta text-s">
          {formatFeatureUses(feature.uses, columns)}
        </p>
      )}
      {feature.proficiencies.length > 0 && (
        <p className="feature-entry__meta text-s">
          Proficiencies:{" "}
          {feature.proficiencies.map(formatProficiencyGrant).join("; ")}
        </p>
      )}
      {feature.weaponMastery && (
        <p className="feature-entry__meta text-s">
          You can use the mastery properties of{" "}
          {formatWeaponMasteryCount(feature.weaponMastery, columns).before}{" "}
          <Link to={weaponMasteryHref(systemSlug, feature.weaponMastery)}>
            {formatWeaponMasteryWeapons(feature.weaponMastery)}
          </Link>{" "}
          of your choice
          {formatWeaponMasteryCount(feature.weaponMastery, columns).after}.
        </p>
      )}
      {feature.featGrants.map((grant, index) => (
        <p key={index} className="feature-entry__meta text-s">
          <FeatGrantText
            grant={grant}
            systemSlug={systemSlug}
            columns={columns}
            featLabels={featLabels}
          />
        </p>
      ))}
      {feature.powerGrants.map((grant, index) => (
        <div key={index} className="feature-entry__meta text-s">
          <PowerGrantText grant={grant} systemSlug={systemSlug} columns={columns} />
        </div>
      ))}
      {feature.description && (
        <div dangerouslySetInnerHTML={{ __html: feature.description }} />
      )}
      {feature.choices.map((choice) => (
        <div key={choice.id} className="feature-entry__choice">
          <p className="text-m--bold">{formatChoiceHeading(choice, columns)}</p>
          <ul className="feature-entry__options">
            {choice.options.map((option) => {
              const details = formatChoiceOptionDetails(option);
              return (
                <li key={option.id}>
                  <strong>{option.name}</strong>
                  {details.length > 0 && (
                    <span className="feature-entry__option-details text-s">
                      {" "}
                      ({details.join(". ")})
                    </span>
                  )}
                  {option.description && (
                    <div
                      dangerouslySetInnerHTML={{ __html: option.description }}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
};
