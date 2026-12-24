import React, { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { PowerSystemInput, PowerSystemType, SystemType } from "@mod20/types";
import { Button } from "@mds/ui";

import Card from "../Card/Card";
import Checkbox from "../Checkbox/Checkbox";
import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import { FormDate } from "../FormDate/FormDate";
import FormDetails from "../FormDetails/FormDetails";
import FormGroup from "../FormGroup/FormGroup";
import FormRow from "../FormRow/FormRow";
import IconD20 from "../IconD20/IconD20";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { PowerCategoriesField } from "../PowerCategoriesField";
import { PowerComponentsField } from "../PowerComponentsField";
import { ResourceTablesField } from "../ResourceTablesField";
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import {
  createPowerSystemFormData,
  fitTableForm,
  LABEL_MAX_LENGTH,
  MAX_TIER_MAX,
  MAX_TIER_MIN,
  POWER_SYSTEM_NAME_MAX_LENGTH,
  POWER_SYSTEM_NAME_MIN_LENGTH,
  PowerSystemFormData,
  powerSystemFormToInput,
  RESOURCE_VALUE_MAX,
  validatePowerSystemLists,
} from "../../types/powerSystemForm";
import "./AdminPowerSystemForm.scss";

interface AdminPowerSystemFormProps {
  powerSystem?: PowerSystemType; // None for a new power system
  system: SystemType;
  isUpdating: boolean;
  // Set while a save is in flight, so the form doesn't reset to stale data
  optimisticData: { name?: string } | null;
  onSubmit: (input: PowerSystemInput) => void;
  onDelete?: () => void;
  isDeleting?: boolean;
}

const isWhole = (text: string, min: number, max: number) => {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= min && value <= max;
};

// A label of 1 to 30 characters
const labelRules = { validate: (text: string) => (text.trim().length >= 1 && text.trim().length <= LABEL_MAX_LENGTH) || `Labels have 1 to ${LABEL_MAX_LENGTH} characters` };

/**
 * Creates or edits a power system (what a game system calls its
 * "spellcasting"): name and rules text, its labels, max tier, optional rules
 * (rituals, concentration, books, focuses), save DC and attack formulas, and
 * its categories, components and resource tables
 */
export const AdminPowerSystemForm: React.FC<AdminPowerSystemFormProps> = ({
  powerSystem,
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  onDelete,
  isDeleting = false,
}) => {
  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<PowerSystemFormData>({ defaultValues: createPowerSystemFormData(powerSystem) });

  // Reload when the saved power system changes (after a save)
  useEffect(() => {
    if (powerSystem && !optimisticData) reset(createPowerSystemFormData(powerSystem));
  }, [powerSystem, optimisticData, reset]);

  const { maxLevel } = system.gameplay;
  const watchedMaxTier = useWatch({ control, name: "maxTier" });
  const maxTier = isWhole(watchedMaxTier, MAX_TIER_MIN, MAX_TIER_MAX) ? Number(watchedMaxTier) : null;
  const tierLabel = useWatch({ control, name: "labels.tier" }) || "Tier";
  const powerPlural = useWatch({ control, name: "labels.powerPlural" }) || "Powers";
  const powerSingular = useWatch({ control, name: "labels.powerSingular" }) || "Power";
  const ritualEnabled = useWatch({ control, name: "rules.ritual.enabled" });
  const concentrationEnabled = useWatch({ control, name: "rules.concentration.enabled" });
  const saveDCEnabled = useWatch({ control, name: "formulas.saveDC.enabled" });
  const attackEnabled = useWatch({ control, name: "formulas.attack.enabled" });
  const tables = useWatch({ control, name: "resourceTables" });

  // Tables follow the max tier as it's typed: slots columns and pool costs
  // are widened or trimmed (as the API does)
  useEffect(() => {
    if (maxTier === null) return;
    const current = getValues("resourceTables");
    const fitted = current.map((table) => fitTableForm(table, maxLevel, maxTier));
    if (JSON.stringify(fitted) !== JSON.stringify(current)) {
      setValue("resourceTables", fitted, { shouldDirty: true });
    }
  }, [maxTier, maxLevel, getValues, setValue]);

  const submit = handleSubmit((data) => onSubmit(powerSystemFormToInput(data)));

  const isNew = !powerSystem;
  const title = powerSystem ? `Edit ${powerSystem.name}` : "New Power System";
  const submitButtonText = isUpdating
    ? isNew
      ? "Creating..."
      : "Saving..."
    : isNew
      ? "Create Power System"
      : "Save Power System";
  // Only saved tables can be the multiclass table (they have an id)
  const multiclassOptions = [
    { value: "", label: "None" },
    ...tables.filter((table) => table.id).map((table) => ({ value: table.id as string, label: table.name })),
  ];
  const errorText = (message?: string) =>
    message && <span className="admin-power-system-form__error">{message}</span>;

  return (
    <div className="content-wrap admin-power-system-form">
      <ContentTitle
        onDelete={powerSystem && onDelete ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={powerSystem?.name}
        entityType="power system"
        onSave={submit}
        isSaving={isUpdating}
        saveButtonText={submitButtonText}
        saveButtonTargetId="primary-save-button"
      >
        {title}
      </ContentTitle>
      <Form className="content" onSubmit={submit}>
        <div className="content__main">
          <Input
            type="text"
            placeholder="For example: Spellcasting"
            label="Name"
            variant="lg"
            maxLength={POWER_SYSTEM_NAME_MAX_LENGTH}
            error={!!errors.name}
            {...register("name", {
              validate: (name) =>
                (name.trim().length >= POWER_SYSTEM_NAME_MIN_LENGTH && name.trim().length <= POWER_SYSTEM_NAME_MAX_LENGTH) ||
                `A name has ${POWER_SYSTEM_NAME_MIN_LENGTH} to ${POWER_SYSTEM_NAME_MAX_LENGTH} characters`,
            })}
          />
          {errorText(errors.name?.message)}

          <TextEditor
            control={control}
            defaultValue={powerSystem?.description}
            name="description"
            label="Rules"
            placeholder="How this power system works..."
          />

          <FormGroup>
            <Label description="The words players see. Leave the tier 0 name empty for no tier 0 (no cantrips).">
              Labels
            </Label>
            <FormRow columns={3}>
              <Input type="text" label="Power" placeholder="Spell" maxLength={LABEL_MAX_LENGTH} {...register("labels.powerSingular", labelRules)} />
              <Input type="text" label="Powers" placeholder="Spells" maxLength={LABEL_MAX_LENGTH} {...register("labels.powerPlural", labelRules)} />
              <Input type="text" label="Tier" placeholder="Level" maxLength={LABEL_MAX_LENGTH} {...register("labels.tier", labelRules)} />
              <Input type="text" label="Tier 0" placeholder="Cantrip" maxLength={LABEL_MAX_LENGTH} {...register("labels.tierZero")} />
              <Input type="text" label="Prepared" placeholder="Prepared" maxLength={LABEL_MAX_LENGTH} {...register("labels.prepared", labelRules)} />
              <Input type="text" label="Focus" placeholder="Spellcasting Focus" maxLength={LABEL_MAX_LENGTH} {...register("labels.focus", labelRules)} />
              <Input type="text" label="Book" placeholder="Spellbook" maxLength={LABEL_MAX_LENGTH} {...register("labels.book", labelRules)} />
            </FormRow>
            {errorText(
              errors.labels?.powerSingular?.message ??
                errors.labels?.powerPlural?.message ??
                errors.labels?.tier?.message ??
                errors.labels?.prepared?.message ??
                errors.labels?.focus?.message ??
                errors.labels?.book?.message,
            )}
          </FormGroup>

          <FormGroup>
            <FormRow columns={3}>
              <Input
                type="number"
                label={`Highest ${tierLabel}`}
                min={MAX_TIER_MIN}
                max={MAX_TIER_MAX}
                {...register("maxTier", {
                  validate: (text) =>
                    isWhole(text, MAX_TIER_MIN, MAX_TIER_MAX) || `A whole number from ${MAX_TIER_MIN} to ${MAX_TIER_MAX}`,
                })}
              />
              <Input
                type="number"
                label="Order"
                min={0}
                {...register("order", {
                  validate: (text) => isWhole(text, 0, RESOURCE_VALUE_MAX) || "A whole number of 0 or more",
                })}
              />
            </FormRow>
            {errorText(errors.maxTier?.message ?? errors.order?.message)}
          </FormGroup>

          <FormGroup>
            <Label description="Optional rules. Turn one off if the system doesn't use it.">Rules</Label>
            <div className="admin-power-system-form__rule">
              <Checkbox id="rule-ritual" label="Rituals" {...register("rules.ritual.enabled")} />
              {ritualEnabled && (
                <Input type="text" label="Called" maxLength={LABEL_MAX_LENGTH} {...register("rules.ritual.label", labelRules)} />
              )}
            </div>
            <div className="admin-power-system-form__rule">
              <Checkbox id="rule-concentration" label="Concentration" {...register("rules.concentration.enabled")} />
              {concentrationEnabled && (
                <Input
                  type="text"
                  label="Called"
                  maxLength={LABEL_MAX_LENGTH}
                  {...register("rules.concentration.label", labelRules)}
                />
              )}
            </div>
            <Checkbox id="rule-book" label="Books (named by the Book label)" {...register("rules.book.enabled")} />
            <Checkbox id="rule-focus" label="Focuses (named by the Focus label)" {...register("rules.focus.enabled")} />
            {errorText(errors.rules?.ritual?.label?.message ?? errors.rules?.concentration?.label?.message)}
          </FormGroup>

          <FormGroup>
            <Label description="How a caster's save DC and attack bonus are worked out. The ability is the caster's (set on the role).">
              Formulas
            </Label>
            <div className="admin-power-system-form__rule">
              <Checkbox id="formula-save-dc" label="Save DC" {...register("formulas.saveDC.enabled")} />
              {saveDCEnabled && (
                <>
                  <Input
                    type="number"
                    label="Base"
                    min={0}
                    {...register("formulas.saveDC.base", {
                      validate: (text) => isWhole(text, 0, RESOURCE_VALUE_MAX) || `A whole number from 0 to ${RESOURCE_VALUE_MAX}`,
                    })}
                  />
                  <Checkbox id="formula-save-dc-ability" label="+ ability modifier" {...register("formulas.saveDC.addAbility")} />
                  <Checkbox
                    id="formula-save-dc-proficiency"
                    label="+ proficiency bonus"
                    {...register("formulas.saveDC.addProficiencyBonus")}
                  />
                </>
              )}
            </div>
            <div className="admin-power-system-form__rule">
              <Checkbox id="formula-attack" label="Attack" {...register("formulas.attack.enabled")} />
              {attackEnabled && (
                <>
                  <Checkbox id="formula-attack-ability" label="+ ability modifier" {...register("formulas.attack.addAbility")} />
                  <Checkbox
                    id="formula-attack-proficiency"
                    label="+ proficiency bonus"
                    {...register("formulas.attack.addProficiencyBonus")}
                  />
                </>
              )}
            </div>
            {errorText(errors.formulas?.saveDC?.base?.message)}
          </FormGroup>

          <PowerCategoriesField control={control} register={register} powerLabel={powerPlural} />

          <Controller
            control={control}
            name="components"
            render={({ field }) => (
              <PowerComponentsField value={field.value} onChange={field.onChange} powerLabel={powerSingular} />
            )}
          />

          {/* Checks the lists and tables together, before the save */}
          <Controller
            control={control}
            name="resourceTables"
            rules={{ validate: () => validatePowerSystemLists(getValues()) }}
            render={({ field, fieldState: { error } }) => (
              <ResourceTablesField
                value={field.value}
                onChange={field.onChange}
                maxLevel={maxLevel}
                maxTier={maxTier ?? Number(createPowerSystemFormData(powerSystem).maxTier)}
                tierLabel={tierLabel}
                error={error?.message}
              />
            )}
          />

          <Select
            id="power-system-multiclass-table"
            label="Multiclass Table"
            options={multiclassOptions}
            {...register("multiclassTable")}
          />
          <span className="text-s">
            The table a multiclass caster&apos;s combined level reads from. Save a new table before choosing it.
          </span>
        </div>

        <aside className="content__sidebar">
          <FormGroup>
            <Label>Power System Details</Label>
            <Card>
              <FormDetails>
                {powerSystem && (
                  <div className="form-date-wrapper">
                    <FormDate label="Created at" date={powerSystem.createdAt} />
                    <FormDate label="Updated at" date={powerSystem.updatedAt} />
                  </div>
                )}
                <Button
                  id="primary-save-button"
                  disabled={isUpdating}
                  fullWidth
                  type="submit"
                  trailingIcon={<IconD20 className="w-5 h-5" />}
                >
                  {submitButtonText}
                </Button>
              </FormDetails>
            </Card>
          </FormGroup>
        </aside>
      </Form>
    </div>
  );
};
