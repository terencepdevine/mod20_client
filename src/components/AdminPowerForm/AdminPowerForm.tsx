import React, { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import { PowerInput, PowerSystemType, PowerType, SystemListItemType, SystemType } from "@mod20/types";
import { Button } from "@mds/ui";

import Card from "../Card/Card";
import Checkbox from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup";
import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import { FormDate } from "../FormDate/FormDate";
import FormDetails from "../FormDetails/FormDetails";
import FormGroup from "../FormGroup/FormGroup";
import IconD20 from "../IconD20/IconD20";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { MediaLibraryImageField } from "../MediaLibrary";
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import { useCastingLabels } from "../../hooks/useCastingLabels";
import { usePowerCasters } from "../../hooks/usePowerCasters";
import { useSystemList } from "../../hooks/useSystemList";
import {
  COMPONENT_DETAILS_MAX_LENGTH,
  createPowerFormData,
  DURATION_TYPE_OPTIONS,
  hasResourceCosts,
  POWER_NAME_MAX_LENGTH,
  PowerFormData,
  powerFormToInput,
  RANGE_TYPE_OPTIONS,
  REACTION_TRIGGER_MAX_LENGTH,
  validatePowerForm,
} from "../../types/powerForm";
import "./AdminPowerForm.scss";

interface AdminPowerFormProps {
  power?: PowerType; // None for a new power
  system: SystemType;
  powerSystems: PowerSystemType[];
  initialPowerSystem?: string; // A new power's power system (?powerSystem=)
  initialRoles?: string[]; // A new power's lists (?role=)
  isUpdating: boolean;
  // Set while a save is in flight, so the form doesn't reset to stale data
  optimisticData: { name?: string } | null;
  onSubmit: (input: PowerInput) => void;
  onDelete?: () => void;
  isDeleting?: boolean;
}

// A stable empty list while the time units load, so effects don't re-run
const NO_TIME_UNITS: SystemListItemType[] = [];
const NO_ROLES: string[] = [];

interface PowerFieldsProps {
  power?: PowerType;
  system: SystemType;
  powerSystem: PowerSystemType;
  powerSystems: PowerSystemType[];
  isUpdating: boolean;
  optimisticData: { name?: string } | null;
  onSubmit: (input: PowerInput) => void;
  onDelete?: () => void;
  isDeleting: boolean;
  onPowerSystemChange: (id: string) => void;
  initialRoles: string[];
}

/**
 * The form for one power system: only the fields it enables (its tiers,
 * categories and components; rituals, concentration and resource costs
 * when it has them), worded by its labels. Keyed by power system, so a new
 * power's form starts over when its power system changes.
 */
const PowerFields: React.FC<PowerFieldsProps> = ({
  power,
  system,
  powerSystem,
  powerSystems,
  isUpdating,
  optimisticData,
  onSubmit,
  onDelete,
  isDeleting,
  onPowerSystemChange,
  initialRoles,
}) => {
  const words = useCastingLabels(powerSystem);
  const { data: timeUnitsData, isPending: timeUnitsPending } = useSystemList(system.slug, "time-units");
  const timeUnits = timeUnitsData ?? NO_TIME_UNITS;
  const { data: shapes = [] } = useSystemList(system.slug, "area-shapes");
  const { data: damageTypes = [] } = useSystemList(system.slug, "damage-types");
  const { data: conditions = [] } = useSystemList(system.slug, "conditions");
  const casters = usePowerCasters(system.slug, powerSystem.id);
  const [problem, setProblem] = useState<string | null>(null);
  const { displayCurrency, currencies, units } = system.gameplay;

  const { control, register, handleSubmit, reset, formState: { errors } } = useForm<PowerFormData>({
    defaultValues: createPowerFormData(power, { powerSystem, displayCurrency, timeUnits, roles: initialRoles }),
  });

  // Reload when the saved power changes (after a save), or once the time units load
  useEffect(() => {
    if (!optimisticData && !timeUnitsPending) {
      reset(createPowerFormData(power, { powerSystem, displayCurrency, timeUnits, roles: initialRoles }));
    }
  }, [power, optimisticData, timeUnitsPending, timeUnits, powerSystem, displayCurrency, initialRoles, reset]);

  const tier = Number(useWatch({ control, name: "tier" }));
  const castingUnit = useWatch({ control, name: "castingUnit" });
  const rangeType = useWatch({ control, name: "rangeType" });
  const hasArea = useWatch({ control, name: "hasArea" });
  const durationType = useWatch({ control, name: "durationType" });
  const componentForms = useWatch({ control, name: "components" });
  const isReaction = timeUnits.find((unit) => unit.id === castingUnit)?.timeKind === "reaction";

  const submit = handleSubmit((data) => {
    const check = validatePowerForm(data, powerSystem, timeUnits);
    setProblem(check === true ? null : check);
    if (check === true) onSubmit(powerFormToInput(data, powerSystem, timeUnits));
  });

  const isNew = !power;
  const power1 = words.power;
  const title = power ? `Edit ${power.name}` : `New ${power1}`;
  const submitButtonText = isUpdating ? (isNew ? "Creating..." : "Saving...") : isNew ? `Create ${power1}` : `Save ${power1}`;
  const tierOptions = Array.from({ length: powerSystem.maxTier + 1 }, (_, value) => value)
    .filter((value) => value > 0 || words.hasTierZero)
    .map((value) => ({ value: String(value), label: words.tierName(value) }));
  const durationUnits = timeUnits.filter((unit) => unit.timeKind === "length");
  const currencyOptions = currencies.map((currency) => ({ value: currency.id, label: currency.abbreviation }));
  const errorText = (message?: string | null) => message && <span className="admin-power-form__error">{message}</span>;

  return (
    <div className="content-wrap admin-power-form">
      <ContentTitle
        onDelete={power && onDelete ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={power?.name}
        entityType={words.lower(power1)}
        onSave={submit}
        isSaving={isUpdating}
        saveButtonText={submitButtonText}
        saveButtonTargetId="primary-save-button"
      >
        {title}
      </ContentTitle>
      <Form className="content" onSubmit={submit}>
        <div className="content__main">
          {isNew ? (
            <Select
              id="power-system"
              label="Power System"
              options={powerSystems.map((entry) => ({ value: entry.id, label: entry.name }))}
              value={powerSystem.id}
              onChange={(event) => onPowerSystemChange(event.target.value)}
            />
          ) : (
            <p className="admin-power-form__hint text-s">
              A {words.lower(power1)} of {powerSystem.name}. Its power system can&apos;t change.
            </p>
          )}

          <Input
            type="text"
            label="Name"
            variant="lg"
            maxLength={POWER_NAME_MAX_LENGTH}
            placeholder={`Enter ${words.lower(power1)} name...`}
            error={!!errors.name}
            {...register("name", { required: "A name is required" })}
          />

          <div className="admin-power-form__row">
            <Select id="power-tier" label={powerSystem.labels.tier} options={tierOptions} {...register("tier")} />
            {powerSystem.categories.length > 0 && (
              <Select
                id="power-category"
                label="Category"
                options={powerSystem.categories.map((category) => ({ value: category.id, label: category.name }))}
                {...register("category")}
              />
            )}
            {words.ritual && <Checkbox id="power-ritual" label={words.ritual} {...register("ritual")} />}
          </div>

          <FormGroup>
            <Label>Casting Time</Label>
            <div className="admin-power-form__row">
              <Input type="number" label="Amount" min={1} {...register("castingAmount")} />
              <Select
                id="power-casting-unit"
                label="Unit"
                options={timeUnits.map((unit) => ({ value: unit.id, label: unit.name }))}
                {...register("castingUnit")}
              />
            </div>
            {isReaction && (
              <Input
                type="text"
                label="Trigger"
                placeholder="which you take when you are hit by an attack roll"
                maxLength={REACTION_TRIGGER_MAX_LENGTH}
                {...register("reactionTrigger")}
              />
            )}
          </FormGroup>

          <FormGroup>
            <Label>Range and Area</Label>
            <div className="admin-power-form__row">
              <Select id="power-range" label="Range" options={RANGE_TYPE_OPTIONS} {...register("rangeType")} />
              {rangeType === "distance" && (
                <Input type="number" label={`Distance (${units.distance.abbreviation})`} min={1} {...register("rangeDistance")} />
              )}
              <Checkbox id="power-has-area" label="Has an area" {...register("hasArea")} />
              {hasArea && (
                <>
                  <Select
                    id="power-area-shape"
                    label="Shape"
                    placeholder="Choose a shape"
                    options={shapes.map((shape) => ({ value: shape.id, label: shape.name }))}
                    {...register("areaShape")}
                  />
                  <Input type="number" label={`Size (${units.distance.abbreviation})`} min={1} {...register("areaSize")} />
                </>
              )}
            </div>
          </FormGroup>

          {powerSystem.components.length > 0 && (
            <FormGroup>
              <Label>Components</Label>
              {powerSystem.components.map((component) => {
                const selected = componentForms?.[component.id]?.selected;
                return (
                  <div key={component.id} className="admin-power-form__component">
                    <Checkbox
                      id={`power-component-${component.id}`}
                      label={`${component.name} (${component.abbreviation})`}
                      {...register(`components.${component.id}.selected`)}
                    />
                    {selected && component.hasDetails && (
                      <Input
                        type="text"
                        label="Details"
                        maxLength={COMPONENT_DETAILS_MAX_LENGTH}
                        {...register(`components.${component.id}.details`)}
                      />
                    )}
                    {selected && component.hasCost && (
                      <>
                        <Input type="number" label="Cost" min={1} {...register(`components.${component.id}.costAmount`)} />
                        <Select
                          id={`power-component-${component.id}-currency`}
                          label="Currency"
                          options={currencyOptions}
                          {...register(`components.${component.id}.costCurrency`)}
                        />
                      </>
                    )}
                    {selected && component.canBeConsumed && (
                      <Checkbox
                        id={`power-component-${component.id}-consumed`}
                        label={`The ${words.lower(power1)} consumes it`}
                        {...register(`components.${component.id}.consumed`)}
                      />
                    )}
                  </div>
                );
              })}
            </FormGroup>
          )}

          <FormGroup>
            <Label>Duration</Label>
            <div className="admin-power-form__row">
              <Select id="power-duration" label="Duration" options={DURATION_TYPE_OPTIONS} {...register("durationType")} />
              {durationType === "time" && (
                <>
                  <Input type="number" label="Amount" min={1} {...register("durationAmount")} />
                  <Select
                    id="power-duration-unit"
                    label="Unit"
                    options={durationUnits.map((unit) => ({ value: unit.id, label: unit.name }))}
                    {...register("durationUnit")}
                  />
                </>
              )}
              {words.concentration && (
                <Checkbox id="power-concentration" label={words.concentration} {...register("concentration")} />
              )}
            </div>
          </FormGroup>

          {hasResourceCosts(powerSystem) && (
            <Input
              type="number"
              label="Cost"
              min={0}
              placeholder={`The ${words.lower(powerSystem.labels.tier)}'s cost`}
              {...register("resourceCost")}
            />
          )}

          <FormGroup>
            <Label description="For filtering: what the power deals, the save it calls for, its attack and the conditions it causes.">
              Mechanics
            </Label>
            <div className="admin-power-form__row">
              <Select
                id="power-saving-throw"
                label="Saving Throw"
                options={[{ value: "", label: "None" }, ...(system.gameplay.abilities ?? []).map((ability) => ({ value: ability.id, label: ability.name }))]}
                {...register("savingThrow")}
              />
              <Select
                id="power-attack"
                label="Attack"
                options={[
                  { value: "", label: "None" },
                  { value: "melee", label: "Melee" },
                  { value: "ranged", label: "Ranged" },
                ]}
                {...register("attack")}
              />
            </div>
            <Label>Damage Types</Label>
            <Controller
              control={control}
              name="damageTypes"
              render={({ field }) => (
                <CheckboxGroup
                  id="power-damage-types"
                  options={damageTypes.map((item) => ({ value: item.id, label: item.name }))}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Label>Conditions</Label>
            <Controller
              control={control}
              name="conditions"
              render={({ field }) => (
                <CheckboxGroup
                  id="power-conditions"
                  options={conditions.map((item) => ({ value: item.id, label: item.name }))}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </FormGroup>

          <FormGroup>
            <Label description={`Lists only take those that cast with ${powerSystem.name}.`}>{`${words.powers} Lists`}</Label>
            {!casters.isPending && casters.roles.length === 0 && casters.subroles.length === 0 && (
              <p className="admin-power-form__hint text-s">
                Nothing casts with {powerSystem.name} yet. Add it to a role&apos;s casting first.
              </p>
            )}
            <Controller
              control={control}
              name="roles"
              render={({ field }) => (
                <CheckboxGroup
                  id="power-roles"
                  options={casters.roles.map((role) => ({ value: role.id, label: role.name }))}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="subroles"
              render={({ field }) => (
                <CheckboxGroup
                  id="power-subroles"
                  options={casters.subroles.map((subrole) => ({ value: subrole.id, label: `${subrole.roleName}: ${subrole.name}` }))}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </FormGroup>

          <TextEditor control={control} defaultValue={power?.description} name="description" label="Description" />
          {tier > 0 ? (
            <TextEditor
              control={control}
              defaultValue={power?.higherTiers}
              name="higherTiers"
              label={`At Higher ${powerSystem.labels.tier}s`}
            />
          ) : (
            <TextEditor
              control={control}
              defaultValue={power?.tierZeroUpgrade}
              name="tierZeroUpgrade"
              label={`${words.tierName(0)} Upgrade`}
            />
          )}
          {errorText(problem ?? errors.name?.message)}
        </div>

        <aside className="content__sidebar">
          <FormGroup>
            <Label>{power1} Details</Label>
            <Card>
              <FormDetails>
                {power && (
                  <div className="form-date-wrapper">
                    <FormDate label="Created at" date={power.createdAt} />
                    <FormDate label="Updated at" date={power.updatedAt} />
                  </div>
                )}
                <Button id="primary-save-button" disabled={isUpdating} fullWidth type="submit" trailingIcon={<IconD20 className="w-5 h-5" />}>
                  {submitButtonText}
                </Button>
                {power && (
                  <Link to={`/systems/${system.slug}/powers/${powerSystem.slug}/${power.slug}`} className="text-s">
                    View {words.lower(power1)}
                  </Link>
                )}
              </FormDetails>
            </Card>
          </FormGroup>
          <MediaLibraryImageField
            type="gallery"
            label="Images"
            description={`Images of this ${words.lower(power1)}`}
            isMultiple={true}
            maxCount={9}
            fieldKey="images"
          />
        </aside>
      </Form>
    </div>
  );
};

/**
 * Creates or edits a power. A new power picks its power system first (from
 * ?powerSystem=, or the first); the rest of the form follows that power
 * system. A saved power's power system can't change.
 */
export const AdminPowerForm: React.FC<AdminPowerFormProps> = ({
  power,
  system,
  powerSystems,
  initialPowerSystem,
  initialRoles = NO_ROLES,
  isUpdating,
  optimisticData,
  onSubmit,
  onDelete,
  isDeleting = false,
}) => {
  const [chosen, setChosen] = useState(power?.powerSystem.id ?? initialPowerSystem ?? powerSystems[0]?.id ?? "");
  const powerSystem = powerSystems.find((entry) => entry.id === chosen) ?? powerSystems[0];

  if (!powerSystem) {
    return (
      <div className="content-wrap">
        <p className="text-m">This system has no power systems yet. Create one under Power Systems first.</p>
      </div>
    );
  }

  return (
    <PowerFields
      key={powerSystem.id}
      power={power}
      system={system}
      powerSystem={powerSystem}
      powerSystems={powerSystems}
      isUpdating={isUpdating}
      optimisticData={optimisticData}
      onSubmit={onSubmit}
      onDelete={onDelete}
      isDeleting={isDeleting}
      onPowerSystemChange={setChosen}
      initialRoles={initialRoles}
    />
  );
};
