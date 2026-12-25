import React from "react";
import { AbilityType, PowerSystemType, RoleColumn } from "@mod20/types";
import { Button } from "@mds/ui";

import Checkbox from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup";
import { FeatureUsesField } from "../FeatureUsesField";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { ScalingAmountField } from "../ScalingAmountField";
import Select from "../Select/Select";
import { useCastingLabels } from "../../hooks/useCastingLabels";
import { usePowerCasters } from "../../hooks/usePowerCasters";
import { usePowers } from "../../hooks/usePowers";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import {
  MAX_GRANTED_POWERS,
  MAX_POWER_GRANTS,
  newGrantedPower,
  newPowerGrant,
  PowerGrantFormData,
} from "../../types/powerGrantForm";
import { PowerRow } from "../../utils/powerList";
import "./PowerGrantsField.scss";

interface PowerGrantsFieldProps {
  id: string; // Unique prefix for input ids
  systemSlug: string; // Power systems, powers and lists come from the system
  value: PowerGrantFormData[];
  onChange: (value: PowerGrantFormData[]) => void;
  abilities: AbilityType[]; // Ability modifier counts and casting abilities
  columns: RoleColumn[]; // Column counts and uses (none for feats and race traits)
  maxLevel: number; // The system's max level, for "from level"
}

const NO_POWERS: PowerRow[] = [];

/**
 * Edits the powers a feature, race trait or lineage level grants: specific
 * powers (each from a level, when set) or a choice of powers by list, tier,
 * category and ritual; whether they're always prepared; and how they're cast
 * on their own (uses, without a resource, ability). Worded from each power
 * system's labels.
 */
export const PowerGrantsField: React.FC<PowerGrantsFieldProps> = ({
  id,
  systemSlug,
  value,
  onChange,
  abilities,
  columns,
  maxLevel,
}) => {
  const { data: powerSystems = [] } = usePowerSystems(systemSlug);
  // Every power of the system: one fetch shared by every grant and picker
  const { data } = usePowers(systemSlug);
  const powers = data?.powers ?? NO_POWERS;

  // Nothing to grant from without a power system
  if (!powerSystems.length && !value.length) return null;

  return (
    <div className="power-grants-field">
      <Label description="Powers gained with this, such as domain spells or a lineage's spells.">
        Power Grants
      </Label>
      {value.map((grant, index) => {
        const powerSystem = powerSystems.find((entry) => entry.id === grant.powerSystem);
        return (
          powerSystem && (
            <PowerGrantEntry
              key={grant.key}
              id={`${id}-${grant.key}`}
              grant={grant}
              systemSlug={systemSlug}
              powerSystem={powerSystem}
              powerSystems={powerSystems}
              powers={powers}
              abilities={abilities}
              columns={columns}
              maxLevel={maxLevel}
              onChange={(changes) =>
                onChange(value.map((other, at) => (at === index ? { ...other, ...changes } : other)))
              }
              onRemove={() => onChange(value.filter((_, at) => at !== index))}
            />
          )
        );
      })}
      <Button
        type="button"
        variant="tertiary"
        size="s"
        onClick={() => onChange([...value, newPowerGrant(powerSystems[0].id)])}
        disabled={!powerSystems.length || value.length >= MAX_POWER_GRANTS}
      >
        + Add Power Grant
      </Button>
    </div>
  );
};

interface PowerGrantEntryProps {
  id: string;
  grant: PowerGrantFormData;
  systemSlug: string;
  powerSystem: PowerSystemType;
  powerSystems: PowerSystemType[];
  powers: PowerRow[]; // The system's
  abilities: AbilityType[];
  columns: RoleColumn[];
  maxLevel: number;
  onChange: (changes: Partial<PowerGrantFormData>) => void;
  onRemove: () => void;
}

// One grant, worded by its power system's labels
const PowerGrantEntry: React.FC<PowerGrantEntryProps> = ({
  id,
  grant,
  systemSlug,
  powerSystem,
  powerSystems,
  powers,
  abilities,
  columns,
  maxLevel,
  onChange,
  onRemove,
}) => {
  const words = useCastingLabels(powerSystem);
  const casters = usePowerCasters(systemSlug, powerSystem.id);
  const prepared = words.lower(powerSystem.labels.prepared);
  const ownPowers = powers
    .filter((power) => power.powerSystem.id === powerSystem.id)
    .sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
  const tiers = Array.from({ length: powerSystem.maxTier + 1 }, (_, tier) => tier).filter(
    (tier) => tier > 0 || words.hasTierZero,
  );

  const typeOptions = [
    { value: "fixed", label: `Specific ${words.powers}` },
    { value: "choice", label: `A choice of ${words.powers}` },
  ];
  const powerOptions = [
    { value: "", label: `Choose a ${words.lower(words.power)}` },
    ...ownPowers.map((power) => ({ value: power.id, label: `${power.name} (${words.tierName(power.tier)})` })),
  ];
  const abilityOptions = [
    { value: "", label: `The character's ${words.castingAbility}` },
    { value: "choice", label: "Chosen when gained" },
    ...abilities.map((ability) => ({ value: ability.id, label: ability.name })),
  ];

  const updatePower = (key: string, changes: Partial<PowerGrantFormData["powers"][number]>) =>
    onChange({ powers: grant.powers.map((entry) => (entry.key === key ? { ...entry, ...changes } : entry)) });

  return (
    <section className="power-grants-field__grant" aria-label={`${powerSystem.name} grant`}>
      {powerSystems.length > 1 && (
        <Select
          id={`${id}-power-system`}
          label="Power system"
          options={powerSystems.map((entry) => ({ value: entry.id, label: entry.name }))}
          value={grant.powerSystem}
          // Powers, lists and categories belong to a power system
          onChange={(event) =>
            onChange({ powerSystem: event.target.value, powers: [], roles: [], subroles: [], categories: [], tiers: [], ritual: false })
          }
        />
      )}
      <Select
        id={`${id}-type`}
        label="Grants"
        options={typeOptions}
        value={grant.type}
        onChange={(event) => onChange({ type: event.target.value as PowerGrantFormData["type"] })}
      />

      {grant.type === "fixed" ? (
        <div className="power-grants-field__powers">
          <Label description="From level: the character level the power is gained at; leave empty for when this is gained.">
            {words.powers}
          </Label>
          {grant.powers.map((entry) => (
            <div key={entry.key} className="power-grants-field__power">
              <Select
                id={`${id}-${entry.key}-power`}
                label={words.power}
                options={powerOptions}
                value={entry.power}
                onChange={(event) => updatePower(entry.key, { power: event.target.value })}
              />
              <Input
                id={`${id}-${entry.key}-level`}
                label="From level"
                type="number"
                min={1}
                max={maxLevel}
                value={entry.minLevel}
                onChange={(event) => updatePower(entry.key, { minLevel: event.target.value })}
              />
              <Button
                type="button"
                variant="tertiary"
                size="s"
                onClick={() => onChange({ powers: grant.powers.filter((other) => other.key !== entry.key) })}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="tertiary"
            size="s"
            onClick={() => onChange({ powers: [...grant.powers, newGrantedPower()] })}
            disabled={grant.powers.length >= MAX_GRANTED_POWERS}
          >
            + Add {words.power}
          </Button>
        </div>
      ) : (
        <>
          <ScalingAmountField
            id={`${id}-count`}
            label={`Number of ${words.powers}`}
            value={grant.count}
            onChange={(count) => onChange({ count })}
            abilities={abilities}
            columns={columns}
          />
          <Label description="None checked means any.">{words.power} lists</Label>
          <CheckboxGroup
            id={`${id}-roles`}
            options={casters.roles.map((role) => ({ value: role.id, label: role.name }))}
            value={grant.roles}
            onChange={(roles) => onChange({ roles })}
          />
          {casters.subroles.length > 0 && (
            <CheckboxGroup
              id={`${id}-subroles`}
              options={casters.subroles.map((subrole) => ({
                value: subrole.id,
                label: `${subrole.role.name}: ${subrole.name}`,
              }))}
              value={grant.subroles}
              onChange={(subroles) => onChange({ subroles })}
            />
          )}
          <Label description="None checked means any.">{powerSystem.labels.tier}</Label>
          <CheckboxGroup
            id={`${id}-tiers`}
            options={tiers.map((tier) => ({ value: String(tier), label: words.tierName(tier) }))}
            value={grant.tiers}
            onChange={(selected) => onChange({ tiers: selected })}
          />
          {powerSystem.categories.length > 0 && (
            <>
              <Label description="None checked means any.">Categories</Label>
              <CheckboxGroup
                id={`${id}-categories`}
                options={powerSystem.categories.map((category) => ({ value: category.id, label: category.name }))}
                value={grant.categories}
                onChange={(categories) => onChange({ categories })}
              />
            </>
          )}
          {words.ritual && (
            <Checkbox
              id={`${id}-ritual`}
              label={`Only ${words.rituals}`}
              checked={grant.ritual}
              onChange={(event) => onChange({ ritual: event.target.checked })}
            />
          )}
        </>
      )}

      <Checkbox
        id={`${id}-always-prepared`}
        label={`Always ${prepared}`}
        checked={grant.alwaysPrepared}
        onChange={(event) => onChange({ alwaysPrepared: event.target.checked })}
      />
      <Checkbox
        id={`${id}-has-casting`}
        label="Cast on their own"
        description={`Limited uses, without spending a ${powerSystem.name} resource, or another ability (a lineage's or feat's ${words.powers}).`}
        checked={grant.hasCasting}
        onChange={(event) => onChange({ hasCasting: event.target.checked })}
      />
      {grant.hasCasting && (
        <div className="power-grants-field__casting">
          <FeatureUsesField
            id={`${id}-uses`}
            value={grant.uses}
            onChange={(uses) => onChange({ uses })}
            abilities={abilities}
            columns={columns}
          />
          <Checkbox
            id={`${id}-without-resource`}
            label={`Without spending a ${powerSystem.name} resource`}
            checked={grant.withoutResource}
            onChange={(event) => onChange({ withoutResource: event.target.checked })}
          />
          <Select
            id={`${id}-ability`}
            label={words.castingAbility}
            options={abilityOptions}
            value={grant.ability}
            onChange={(event) => onChange({ ability: event.target.value })}
          />
        </div>
      )}

      <Button type="button" variant="tertiary" size="s" onClick={onRemove}>
        Remove power grant
      </Button>
    </section>
  );
};
