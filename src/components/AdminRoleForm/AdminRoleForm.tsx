import type { DownloadableFileType } from "@mod20/types";
import React from "react";
import { Link } from "react-router-dom";
import { Controller, useForm, useWatch, SubmitHandler } from "react-hook-form";

import {
  RoleFormData,
  AdminRoleFormProps,
  createRoleFormData,
} from "../../types/adminTypes";
import { hitDieOptions } from "../../utils/roleUtils";
import { getLabel } from "../../utils/systemLabels";
import { PrimaryAbilitiesField } from "../PrimaryAbilitiesField";
import { CheckboxGroup } from "../CheckboxGroup";
import { ProficiencyGrantsField } from "../ProficiencyGrantsField";
import { useProficiencySources } from "../../hooks/useProficiencySources";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";

import { Alert, Button } from "@mds/ui";
import Card from "../Card/Card";
import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import { FormDate } from "../FormDate/FormDate";
import FormGroup from "../FormGroup/FormGroup";
import FormRow from "../FormRow/FormRow";
import IconD20 from "../IconD20/IconD20";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Checkbox from "../Checkbox/Checkbox";
import { MediaLibraryImageField } from "../MediaLibrary";
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import FormDetails from "../FormDetails/FormDetails";
import { DownloadableFiles } from "../DownloadableFiles/DownloadableFiles";
import { FeaturesSection } from "../FeaturesSection";
import { ClassTableEditor } from "../ClassTableEditor";
import { CastingField } from "../CastingField";
import { PowerList } from "../PowerList";
import { usePowers } from "../../hooks/usePowers";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import { useSystemList } from "../../hooks/useSystemList";
import { validateCasting } from "../../types/castingForm";
import { castingTableViews } from "../../utils/castingTables";
import { StartingEquipmentField } from "../StartingEquipmentField";
import { useEquipmentList } from "../../hooks/useEquipmentList";
import { validateStartingEquipment } from "../../types/startingEquipmentForm";
import { validateRoleColumns } from "../../utils/roleColumns";
import { getRoleLabel, getSubroleLabel } from "../../utils/systemLabels";
import { useApiErrors } from "../../utils/formErrors";
import "./AdminRoleForm.scss";

// Fields that show a save's problems beside them; the rest show at the top
const ROLE_ERROR_FIELDS = ["name", "hitDie", "subroleLevel", "proficiencies", "columns", "casting", "startingEquipment"] as const;

export const AdminRoleForm: React.FC<AdminRoleFormProps> = ({
  role,
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  systemSlug,
  sectionSlug,
  onDelete,
  isDeleting = false,
  onRefetch,
  saveError,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    getValues,
    setError,
    formState: { errors },
  } = useForm<RoleFormData>({ defaultValues: createRoleFormData(role, system.gameplay) });
  const saveProblems = useApiErrors(saveError, setError, ROLE_ERROR_FIELDS);

  // What proficiency grants can offer: the system's skills, languages, lists and groups
  const proficiencySources = useProficiencySources(system);
  const { multiclassing } = system.gameplay;
  const sameAsPrimary = useWatch({ control, name: "multiclass.sameAsPrimary" });
  const abilityOptions = (system.gameplay.abilities ?? []).map((ability) => ({
    value: ability.id,
    label: ability.name,
  }));

  // Items starting equipment can offer
  const { data: equipment = [] } = useEquipmentList(system.slug);

  // Casting: the system's power systems, what a focus can be, and the saved
  // columns column amounts can count. The class table shows each entry's
  // resource table.
  const { data: powerSystems = [] } = usePowerSystems(system.slug);
  // The role's power lists, shown read-only (edited on each power)
  const { data: rolePowers } = usePowers(system.slug, { role: role?.id }, { enabled: !!role });
  const powers = rolePowers?.powers ?? [];
  const { data: gearCategories = [] } = useSystemList(system.slug, "gear-categories");
  const watchedCasting = useWatch({ control, name: "casting" });
  const watchedColumns = useWatch({ control, name: "columns" });
  // Columns casting amounts can count: saved ones by id, new ones by their
  // draft key, which the API swaps for the id in the same save
  const amountColumns = (watchedColumns ?? []).map((column) => ({
    id: column.id ?? column.key,
    name: column.name,
    format: column.format,
    values: column.values,
  }));
  const castingTables = castingTableViews(
    (watchedCasting ?? []).map((entry) => ({ ...entry, startLevel: Number(entry.startLevel) || 1 })),
    powerSystems,
    system.gameplay.maxLevel,
  );
  const powerSystemName = (id: string) => powerSystems.find((powerSystem) => powerSystem.id === id)?.name ?? "Casting";

  // Watch character sheets value
  const characterSheets = watch("characterSheets") || [];

  // Reload when the saved role changes (after a save). Only the settings the
  // form data uses are dependencies, so a system refetch keeps unsaved edits.
  const { maxLevel, displayCurrency, hitDice } = system.gameplay;
  React.useEffect(() => {
    if (role && !optimisticData) {
      reset(createRoleFormData(role, { maxLevel, displayCurrency, hitDice }));
    }
  }, [role, optimisticData, maxLevel, displayCurrency, hitDice, reset]);

  const handleFormSubmit: SubmitHandler<RoleFormData> = (data) => {
    onSubmit(data);
  };

  const handleCharacterSheetsChange = (pdfs: DownloadableFileType[]) => {
    setValue("characterSheets", pdfs, { shouldDirty: true });
  };

  // Computed values
  const showDeleteButton = onDelete && systemSlug && sectionSlug && role;
  const isNewRole = !role;
  const roleLabel = getRoleLabel(system);
  const roleLower = getRoleLabel(system, { lowercase: true });
  const subroleLabel = getSubroleLabel(system);
  const subroleLabelPlural = getSubroleLabel(system, { plural: true });
  const subroleLower = getSubroleLabel(system, { lowercase: true });
  const title = role ? `Edit ${role.name}` : `Create New ${roleLabel}`;
  const submitButtonText = isUpdating
    ? isNewRole
      ? "Creating..."
      : "Saving..."
    : isNewRole
      ? `Create ${roleLabel}`
      : `Save ${roleLabel}`;

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={system?.slug}
        sectionSlug={role?.slug}
        sectionType="roles"
        onDelete={showDeleteButton ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={role?.name}
        entityType={roleLower}
        onSave={handleSubmit(handleFormSubmit)}
        isSaving={isUpdating}
        saveButtonText={submitButtonText}
        saveButtonTargetId="primary-save-button"
      >
        {title}
      </ContentTitle>
      <Form 
        className="content" 
        onSubmit={handleSubmit(handleFormSubmit)}
        style={{ 
          opacity: isUpdating ? 0.8 : 1,
          transition: 'opacity 0.2s ease'
        }}
      >
        <div className="content__main">
          {saveProblems.length > 0 && (
            <Alert status="error" heading={`The ${roleLower} wasn't saved`}>
              {saveProblems.length === 1 ? (
                saveProblems[0]
              ) : (
                <ul className="admin-role-form__problems">
                  {saveProblems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              )}
            </Alert>
          )}
          <Input
            type="text"
            placeholder={`Enter ${roleLower} name...`}
            label={`${roleLabel} Name`}
            variant="lg"
            error={!!errors.name}
            {...register("name", { required: `${roleLabel} name is required` })}
          />
          {errors.name && <span className="admin-role-form__error">{errors.name.message}</span>}

          <TextEditor
            control={control}
            defaultValue={role?.introduction}
            name="introduction"
            label="Introduction"
            placeholder={`Enter ${roleLower} introduction...`}
          />
          {/* Role Attributes */}
          <PrimaryAbilitiesField
            control={control}
            abilities={system?.gameplay?.abilities ?? []}
          />
          <FormRow columns={3}>
            <Select
              placeholder={`Select ${getLabel(system, "hitDie", { lowercase: true })}`}
              label={getLabel(system, "hitDie")}
              options={hitDieOptions(system.gameplay.hitDice)}
              aria-invalid={!!errors.hitDie}
              {...register("hitDie", { required: `${getLabel(system, "hitDie")} is required` })}
            />
            <Input
              type="number"
              label={`${subroleLabel} Level`}
              description={`The level a ${subroleLower} is chosen at; its features start there.`}
              min={1}
              max={system.gameplay.maxLevel}
              step={1}
              error={!!errors.subroleLevel}
              {...register("subroleLevel", {
                valueAsNumber: true,
                validate: (level) =>
                  (Number.isInteger(level) && level >= 1 && level <= system.gameplay.maxLevel) ||
                  `${subroleLabel} level must be a whole number from 1 to ${system.gameplay.maxLevel}`,
              })}
            />
          </FormRow>
          {errors.hitDie && <span className="admin-role-form__error">{errors.hitDie.message}</span>}
          {errors.subroleLevel && (
            <span className="admin-role-form__error">{errors.subroleLevel.message}</span>
          )}

          {/* Proficiencies: saving throws are granted outright; skills, weapons,
              armor and tools are fixed or a choice */}
          <FormGroup>
            <Label description="Saving throws a character of this role is proficient in.">
              Saving Throws
            </Label>
            <Controller
              control={control}
              name="savingThrows"
              render={({ field }) => (
                <CheckboxGroup
                  id="saving-throw"
                  options={abilityOptions}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </FormGroup>
          <Controller
            control={control}
            name="proficiencies"
            rules={{ validate: validateProficiencyGrants }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <ProficiencyGrantsField
                  id="role"
                  value={field.value}
                  onChange={field.onChange}
                  sources={proficiencySources}
                />
                {error && <span className="admin-role-form__error">{error.message}</span>}
              </FormGroup>
            )}
          />

          {/* Class table columns (Rages, Sneak Attack), saved with the role */}
          <Controller
            control={control}
            name="columns"
            rules={{ validate: (columns) => validateRoleColumns(columns, system.gameplay.maxLevel, system.gameplay.units.distance.abbreviation) }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <ClassTableEditor
                  value={field.value}
                  onChange={field.onChange}
                  maxLevel={system.gameplay.maxLevel}
                  proficiencyBonus={system.gameplay.proficiencyBonus}
                  distanceUnit={system.gameplay.units.distance.abbreviation}
                  features={role?.features ?? []}
                  castingTables={castingTables}
                  error={error?.message}
                />
              </FormGroup>
            )}
          />

          {/* How the role casts, one entry per power system */}
          <Controller
            control={control}
            name="casting"
            rules={{
              validate: (casting) =>
                validateCasting(casting, { minLevel: 1, maxLevel: system.gameplay.maxLevel, names: powerSystemName }),
            }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <CastingField
                  id="role-casting"
                  value={field.value}
                  onChange={field.onChange}
                  powerSystems={powerSystems}
                  abilities={system.gameplay.abilities ?? []}
                  columns={amountColumns}
                  gearCategories={gearCategories}
                  minLevel={1}
                  maxLevel={system.gameplay.maxLevel}
                  error={error?.message}
                />
              </FormGroup>
            )}
          />

          {/* The saved casting's power lists, read-only: powers are put on a
              list from their own editor */}
          {role?.casting.map((entry) => {
            const { singular, plural } = entry.powerSystem.labels.power;
            const adminPowers = `/admin/systems/${system.slug}/powers`;
            return (
              <PowerList
                key={entry.powerSystem.id}
                title={`${role.name} ${plural} List`}
                powerSystem={entry.powerSystem}
                powers={powers.filter((power) => power.powerSystem.id === entry.powerSystem.id)}
                linkTo={(power) => `${adminPowers}/${power.slug}`}
              >
                <p className="text-s">
                  <Link to={`${adminPowers}/new?powerSystem=${entry.powerSystem.slug}&role=${role.id}`}>
                    + Add a {singular.toLowerCase()} to this list
                  </Link>{" "}
                  or <Link to={`${adminPowers}?powerSystem=${entry.powerSystem.slug}`}>edit {plural.toLowerCase()}</Link> to put
                  existing ones on it.
                </p>
              </PowerList>
            );
          })}

          {/* Starting equipment: options to choose from */}
          <Controller
            control={control}
            name="startingEquipment"
            rules={{ validate: validateStartingEquipment }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <StartingEquipmentField
                  value={field.value}
                  onChange={field.onChange}
                  items={equipment}
                  currencies={system.gameplay.currencies}
                  displayCurrency={system.gameplay.displayCurrency}
                  error={error?.message}
                />
              </FormGroup>
            )}
          />

          {/* Multiclassing: what taking this role after another needs and gives */}
          {multiclassing.enabled && (
            <FormGroup>
              <Label
                description={`Taking this ${roleLower} after another needs a score of at least ${multiclassing.minimumScore} in these abilities.`}
              >
                Multiclassing
              </Label>
              <Controller
                control={control}
                name="multiclass.sameAsPrimary"
                render={({ field }) => (
                  <Checkbox
                    id="multiclass-same-as-primary"
                    label="Prerequisites are the primary abilities"
                    checked={field.value}
                    onChange={(event) => {
                      // Overriding starts from the primary abilities
                      if (!event.target.checked && !getValues("multiclass.prerequisites.abilities").length) {
                        setValue("multiclass.prerequisites", getValues("primaryAbilities"));
                      }
                      field.onChange(event.target.checked);
                    }}
                  />
                )}
              />
              {!sameAsPrimary && (
                <PrimaryAbilitiesField
                  control={control}
                  abilities={system?.gameplay?.abilities ?? []}
                  name="multiclass.prerequisites"
                  label="Multiclass Prerequisites"
                />
              )}
              <Controller
                control={control}
                name="multiclass.proficiencies"
                rules={{ validate: validateProficiencyGrants }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <ProficiencyGrantsField
                      id="role-multiclass"
                      label="Multiclass Proficiencies"
                      description={`Proficiencies gained when this ${roleLower} isn't a character's first.`}
                      value={field.value}
                      onChange={field.onChange}
                      sources={proficiencySources}
                    />
                    {error && <span className="admin-role-form__error">{error.message}</span>}
                  </>
                )}
              />
            </FormGroup>
          )}

          {/* Subroles: each is edited on its own page */}
          {role && systemSlug && sectionSlug && (
            <FormGroup>
              <Label description={`${subroleLabelPlural} of this ${roleLower}, chosen at level ${role.subroleLevel}.`}>
                {subroleLabelPlural}
              </Label>
              {role.subroles.length > 0 ? (
                <ul className="admin-role-form__subroles">
                  {role.subroles.map((subrole) => (
                    <li key={subrole.id}>
                      <Link to={`/admin/systems/${systemSlug}/roles/${sectionSlug}/subroles/${subrole.slug}`}>
                        {subrole.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="admin-role-form__empty text-s">
                  No {subroleLabelPlural.toLowerCase()} yet.
                </p>
              )}
              <Button
                variant="secondary"
                size="s"
                href={`/admin/systems/${systemSlug}/roles/${sectionSlug}/subroles/new`}
              >
                New {subroleLabel}
              </Button>
            </FormGroup>
          )}

          {/* Features Section */}
          {role && systemSlug && sectionSlug && (
            <FeaturesSection
              features={role.features || []}
              owner={{ systemSlug, roleSlug: sectionSlug }}
              maxLevel={system.gameplay.maxLevel}
              columns={role.columns}
              roleName={role.name}
              abilities={system.gameplay.abilities ?? []}
              proficiencySources={proficiencySources}
              onFeaturesChange={() => {
                if (onRefetch) {
                  onRefetch();
                }
              }}
            />
          )}
        </div>

        <aside className="content__sidebar">
          <FormGroup>
            <Label>{roleLabel} Details</Label>
            <Card>
              <FormDetails>
                {role && (
                  <div className="form-date-wrapper">
                    <FormDate label="Created at" date={role.createdAt} />
                    <FormDate label="Updated at" date={role.updatedAt} />
                  </div>
                )}

                {/* Actions */}
                <Button id="primary-save-button" disabled={isUpdating} fullWidth type="submit"
                  trailingIcon={<IconD20 className="w-5 h-5" />}
                >
                  {submitButtonText}
                </Button>
              </FormDetails>
            </Card>
          </FormGroup>

          {/* Media */}
          <MediaLibraryImageField
            type="gallery"
            label="Featured Images"
            description={`Multiple images that represent this ${roleLower}`}
            isMultiple={true}
            maxCount={9}
            fieldKey="images"
          />

          <MediaLibraryImageField
            type="background"
            label="Background"
            description={`Single background image for this ${roleLower}`}
            isMultiple={false}
            maxCount={1}
            fieldKey="backgroundImageId"
          />

          {/* Character Sheets */}
          {!isNewRole && system?.id && (
            <DownloadableFiles
              systemId={system.id}
              value={characterSheets}
              onChange={handleCharacterSheetsChange}
              label="Character Sheets"
              description="Select PDF character sheets from library or upload new ones"
            />
          )}
        </aside>
      </Form>
    </div>
  );
};
