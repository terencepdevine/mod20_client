import React, { useState } from "react";
import {
  AbilityType,
  PowerCastingRitual,
  PowerSystemType,
  RoleColumn,
  SystemListItemType,
} from "@mod20/types";

import { Button } from "@mds/ui";
import Checkbox from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { ScalingAmountField } from "../ScalingAmountField";
import Select from "../Select/Select";
import { useCastingLabels } from "../../hooks/useCastingLabels";
import { useRecharges } from "../../hooks/useRecharges";
import { withArticle } from "../../utils/roleUtils";
import { CASTING_CHANGE_COUNT_MAX, CastingFormData, newCasting } from "../../types/castingForm";
import "./CastingField.scss";

interface CastingFieldProps {
  id: string; // Unique prefix for input ids
  value: CastingFormData[];
  onChange: (casting: CastingFormData[]) => void;
  powerSystems: PowerSystemType[]; // The game system's
  abilities: AbilityType[];
  columns: RoleColumn[]; // The role's class table columns (column amounts)
  gearCategories: SystemListItemType[]; // What a focus can be
  minLevel: number; // 1, or a subrole's level
  maxLevel: number;
  // Power systems that can't be added here, and why (a subrole can't add
  // one its role uses)
  unavailable?: { ids: string[]; reason: string };
  error?: string; // The form's validation message
}

interface CastingEntryProps {
  id: string;
  entry: CastingFormData;
  powerSystem: PowerSystemType;
  onChange: (changes: Partial<CastingFormData>) => void;
  onRemove: () => void;
  abilities: AbilityType[];
  columns: RoleColumn[];
  gearCategories: SystemListItemType[];
  minLevel: number;
  maxLevel: number;
}

// One power system's settings, worded by its labels
const CastingEntry: React.FC<CastingEntryProps> = ({
  id,
  entry,
  powerSystem,
  onChange,
  onRemove,
  abilities,
  columns,
  gearCategories,
  minLevel,
  maxLevel,
}) => {
  const words = useCastingLabels(powerSystem);
  const recharges = useRecharges();
  const ritualOptions = [
    { value: "none", label: `No ${words.lower(words.rituals)}` },
    { value: "prepared", label: `${words.rituals} from ${words.lower(words.preparedPowers)}` },
    ...(words.book ? [{ value: "book", label: `${words.rituals} from the ${words.book}` }] : []),
  ];

  return (
    <section className="casting-field__entry" aria-label={powerSystem.name}>
      <div className="casting-field__header">
        <h4 className="casting-field__title heading-xs">{powerSystem.name}</h4>
        <Button
          type="button"
          variant="danger"
          size="s"
          onClick={() => {
            if (window.confirm(`Remove ${powerSystem.name} from this list? It is removed when you save.`)) onRemove();
          }}
        >
          Remove {powerSystem.name}
        </Button>
      </div>

      <FormRow columns={3}>
        <Select
          id={`${id}-ability`}
          label={words.castingAbility}
          options={abilities.map((ability) => ({ value: ability.id, label: ability.name }))}
          value={entry.ability}
          onChange={(event) => onChange({ ability: event.target.value })}
        />
        <Input
          id={`${id}-start`}
          type="number"
          label="Starts at Level"
          min={minLevel}
          max={maxLevel}
          value={entry.startLevel}
          onChange={(event) => onChange({ startLevel: event.target.value })}
        />
        <Select
          id={`${id}-table`}
          label="Resource Table"
          options={powerSystem.resourceTables.map((table) => ({ value: table.id, label: table.name }))}
          value={entry.resourceTable}
          onChange={(event) => onChange({ resourceTable: event.target.value })}
        />
      </FormRow>

      {words.hasTierZero && (
        <div className="casting-field__amount">
          <Checkbox
            id={`${id}-has-tier-zero`}
            label={`Knows ${words.tierZeroPlural}`}
            checked={entry.hasTierZero}
            onChange={(event) => onChange({ hasTierZero: event.target.checked })}
          />
          {entry.hasTierZero && (
            <ScalingAmountField
              id={`${id}-tier-zero`}
              label={`${words.tierZeroPlural} Known`}
              value={entry.tierZero}
              onChange={(tierZero) => onChange({ tierZero })}
              abilities={abilities}
              columns={columns}
            />
          )}
        </div>
      )}

      <ScalingAmountField
        id={`${id}-prepared`}
        label={words.preparedPowers}
        value={entry.prepared}
        onChange={(prepared) => onChange({ prepared })}
        abilities={abilities}
        columns={columns}
      />

      <div className="casting-field__change">
        <Select
          id={`${id}-change-when`}
          label={`Changing ${words.preparedPowers}`}
          options={[
            ...recharges.map((item) => ({ value: item.id, label: `After ${withArticle(item.name)}` })),
            { value: "levelUp", label: "On gaining a level" },
          ]}
          value={entry.changeWhen}
          onChange={(event) => onChange({ changeWhen: event.target.value })}
        />
        <Checkbox
          id={`${id}-change-any`}
          label={`Any number of ${words.lower(words.powers)}`}
          checked={entry.changeAny}
          onChange={(event) => onChange({ changeAny: event.target.checked })}
        />
        {!entry.changeAny && (
          <Input
            id={`${id}-change-count`}
            type="number"
            label="How many"
            min={1}
            max={CASTING_CHANGE_COUNT_MAX}
            value={entry.changeCount}
            onChange={(event) => onChange({ changeCount: event.target.value })}
          />
        )}
      </div>

      {words.rituals && (
        <Select
          id={`${id}-ritual`}
          label={words.rituals}
          options={ritualOptions}
          value={entry.ritual}
          onChange={(event) => onChange({ ritual: event.target.value as PowerCastingRitual })}
        />
      )}

      {words.focus && (
        <div className="casting-field__focus">
          <Label description={`Gear a caster can use as a ${words.lower(words.focus)}. None checked means none.`}>
            {words.focus}
          </Label>
          <CheckboxGroup
            id={`${id}-focus`}
            options={gearCategories.map((category) => ({ value: category.id, label: category.name }))}
            value={entry.focus}
            onChange={(focus) => onChange({ focus })}
          />
        </div>
      )}

      {words.book && (
        <Checkbox
          id={`${id}-book`}
          label={`Keeps a ${words.book}`}
          checked={entry.book}
          onChange={(event) => onChange({
            book: event.target.checked,
            // Rituals from the book need one
            ...(!event.target.checked && entry.ritual === "book" && { ritual: "none" as const }),
          })}
        />
      )}
    </section>
  );
};

/**
 * Edits how a role or subrole casts: one entry per power system, added from
 * those not yet used, with its ability, start level, resource table (of
 * that power system), tier 0 and prepared amounts, when prepared powers
 * change, and the rules the power system enables. Every word comes from the
 * power system's labels. A controlled field, for use with Controller.
 */
export const CastingField: React.FC<CastingFieldProps> = ({
  id,
  value,
  onChange,
  powerSystems,
  abilities,
  columns,
  gearCategories,
  minLevel,
  maxLevel,
  unavailable,
  error,
}) => {
  const taken = new Set([...value.map((entry) => entry.powerSystem), ...(unavailable?.ids ?? [])]);
  const addable = powerSystems.filter((powerSystem) => !taken.has(powerSystem.id));
  const [adding, setAdding] = useState("");
  const toAdd = addable.find((powerSystem) => powerSystem.id === adding) ?? addable[0];

  const update = (index: number, changes: Partial<CastingFormData>) =>
    onChange(value.map((entry, i) => (i === index ? { ...entry, ...changes } : entry)));

  return (
    <div className="casting-field">
      <Label description="How this casts with each of the system's power systems.">Casting</Label>

      {value.map((entry, index) => {
        const powerSystem = powerSystems.find((system) => system.id === entry.powerSystem);
        if (!powerSystem) return null;
        return (
          <CastingEntry
            key={entry.key}
            id={`${id}-${entry.key}`}
            entry={entry}
            powerSystem={powerSystem}
            onChange={(changes) => update(index, changes)}
            onRemove={() => onChange(value.filter((_, i) => i !== index))}
            abilities={abilities}
            columns={columns}
            gearCategories={gearCategories}
            minLevel={minLevel}
            maxLevel={maxLevel}
          />
        );
      })}

      {toAdd ? (
        <div className="casting-field__add">
          {addable.length > 1 && (
            <Select
              id={`${id}-add`}
              label="Power System"
              options={addable.map((powerSystem) => ({ value: powerSystem.id, label: powerSystem.name }))}
              value={toAdd.id}
              onChange={(event) => setAdding(event.target.value)}
            />
          )}
          <Button
            type="button"
            variant="secondary"
            size="s"
            onClick={() => onChange([...value, newCasting(toAdd, abilities[0]?.id ?? "", minLevel)])}
          >
            + Add {toAdd.name}
          </Button>
        </div>
      ) : (
        <p className="casting-field__hint text-s">
          {value.length ? "Every power system is in use." : (unavailable?.reason ?? "This system has no power systems yet.")}
        </p>
      )}
      {unavailable && unavailable.ids.length > 0 && <p className="casting-field__hint text-s">{unavailable.reason}</p>}
      {error && <span className="casting-field__error">{error}</span>}
    </div>
  );
};
