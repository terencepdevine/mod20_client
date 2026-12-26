import React, { useEffect } from "react";
import { Controller, useForm, useFieldArray, useWatch, SubmitHandler } from "react-hook-form";
import { Alert } from "@mds/ui";
import { Link } from "react-router-dom";

import {
  SystemFormData,
  AdminSystemFormProps,
  createSystemFormData,
  systemFormToSaveData,
} from "../../types/adminTypes";
import { useFormSubmissionProtection } from "../../hooks/useFormSubmissionProtection";
import { useProficiencySources } from "../../hooks/useProficiencySources";
import { useSystemList } from "../../hooks/useSystemList";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";

// Components
import { LanguagesFieldArray } from "../LanguagesFieldArray";
import { ProficiencyBonusField } from "../ProficiencyBonusField";
import { ProficiencyGrantsField } from "../ProficiencyGrantsField";
import Select from "../Select/Select";
import Checkbox from "../Checkbox/Checkbox";
import { Button } from "@mds/ui";
import Card from "../Card/Card";
import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import { FormDate } from "../FormDate/FormDate";
import FormGroup from "../FormGroup/FormGroup";
import IconD20 from "../IconD20/IconD20";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { MediaLibraryImageField } from "../MediaLibrary/MediaLibraryImageField";
import TextEditor from "../TextEditor/TextEditor";
import FormDetails from "../FormDetails/FormDetails";
import FormRow from "../FormRow/FormRow";
import { useApiErrors } from "../../utils/formErrors";
import { LABEL_DEFAULTS, LABELLED_ENTITIES } from "@mod20/types/src/SystemLabels";
import { parseHitDiceText } from "../../types/adminTypes";
import { getLabel } from "../../utils/systemLabels";
import "./AdminSystemForm.scss";

// Fields that show a save's problems beside them; the rest show at the top
const SYSTEM_ERROR_FIELDS = [
  "gameplay.maxLevel",
  "gameplay.hitDice",
  "gameplay.hitPoints.perLevelFixed",
  "gameplay.multiclassing.minimumScore",
  "gameplay.units.distance.name",
  "gameplay.units.distance.plural",
  "gameplay.units.distance.abbreviation",
  "gameplay.units.longDistance",
  "gameplay.units.longDistance.name",
  "gameplay.units.longDistance.plural",
  "gameplay.units.longDistance.abbreviation",
  "gameplay.units.longDistance.perDistance",
  "gameplay.units.weight.name",
  "gameplay.units.weight.plural",
  "gameplay.units.weight.abbreviation",
  "gameplay.startingLanguages",
] as const;
import { MULTICLASS_SCORE_MAX, MULTICLASS_SCORE_MIN } from "../../utils/multiclassing";
import { ABBREVIATION_MAX_LENGTH, PER_DISTANCE_MAX, PER_DISTANCE_MIN, UNIT_NAME_MAX_LENGTH } from "../../utils/currency";
import { CurrenciesField } from "../CurrenciesField";
import {
  fitProficiencyBonus,
  isMaxLevel,
  MAX_LEVEL_MAX,
  MAX_LEVEL_MIN,
} from "../../utils/proficiencyBonus";

// The units the form edits, with placeholders for name, plural and abbreviation
const UNIT_KINDS = [
  { kind: "distance", label: "Distance Unit", placeholders: ["foot", "feet", "ft"] },
  { kind: "longDistance", label: "Long Distance Unit", placeholders: ["mile", "miles", "mi"] },
  { kind: "weight", label: "Weight Unit", placeholders: ["pound", "pounds", "lb"] },
] as const;

// Entities a system can rename, with their default names
// Every word a system can rename, with its default (the shared LABEL_DEFAULTS)
const LABEL_FIELDS = LABELLED_ENTITIES.map((entity) => ({ entity, ...LABEL_DEFAULTS[entity] }));

// The API's limits (mod20_api utils/systemGameplay.ts)
const HIT_DIE_MIN = 2;
const HIT_DIE_MAX = 100;
const MAX_HIT_DICE = 10;
const HIT_POINTS_FIXED_MAX = 999;

// Hit dice as typed: 1 to 10 different whole numbers from 2 to 100
const validateHitDice = (text: string | undefined) => {
  const dice = parseHitDiceText(text ?? "");
  return (
    (dice.length >= 1 &&
      dice.length <= MAX_HIT_DICE &&
      dice.every((die) => Number.isInteger(die) && die >= HIT_DIE_MIN && die <= HIT_DIE_MAX) &&
      new Set(dice).size === dice.length) ||
    `Enter 1 to ${MAX_HIT_DICE} different whole numbers from ${HIT_DIE_MIN} to ${HIT_DIE_MAX}, such as 4, 6, 8, 10, 12`
  );
};

export const AdminSystemForm: React.FC<AdminSystemFormProps> = ({
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  formatLanguagesForForm,
  systemSlug,
  onDelete,
  isDeleting = false,
  saveError,
}) => {
  // Form setup. It starts from the system, so watched fields (multiclassing,
  // the long distance unit) show their saved values on the first render;
  // useFormSubmissionProtection resets it when the saved system changes.
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    getValues,
    setError,
    formState: { errors },
  } = useForm<SystemFormData>({ defaultValues: createSystemFormData(system, formatLanguagesForForm) });
  const saveProblems = useApiErrors(saveError, setError, SYSTEM_ERROR_FIELDS);
  const {
    fields: languageFields,
    append: appendLanguage,
    remove: removeLanguage,
    move: moveLanguage,
  } = useFieldArray({
    control,
    name: "gameplay.languages",
  });

  // Language categories for the language list; saved languages and the
  // categories for the starting languages
  const { data: languageCategories = [] } = useSystemList(system.slug, "language-categories");
  // Starting languages grant languages from the list above, new ones
  // included (by their draft key, until the save gives them ids)
  const systemSources = useProficiencySources(system);
  const formLanguages = useWatch({ control, name: "gameplay.languages" });
  const proficiencySources = {
    ...systemSources,
    optionsByCategory: {
      ...systemSources.optionsByCategory,
      language: (formLanguages ?? [])
        .filter((language) => language.name.trim())
        .map((language) => ({ id: language.id ?? language.key, name: language.name.trim() })),
    },
  };

  // Prevent form field flashing during save operations
  const { createProtectedSubmitHandler } = useFormSubmissionProtection(
    system,
    isUpdating,
    optimisticData,
    reset,
    (sys) => createSystemFormData(sys, formatLanguagesForForm),
  );

  // The proficiency grid follows the max level as it's typed: one bonus per
  // level, padded with the last value or trimmed (as the API does)
  const formMaxLevel = useWatch({ control, name: "gameplay.maxLevel" });
  const multiclassingEnabled = useWatch({ control, name: "gameplay.multiclassing.enabled" });
  const hasLongDistance = useWatch({ control, name: "gameplay.units.hasLongDistance" });
  const longDistanceName = useWatch({ control, name: "gameplay.units.longDistance.name" });
  const distancePlural = useWatch({ control, name: "gameplay.units.distance.plural" });
  const gridMaxLevel = isMaxLevel(formMaxLevel)
    ? formMaxLevel
    : (system.gameplay?.maxLevel ?? MAX_LEVEL_MIN);
  useEffect(() => {
    const current = getValues("gameplay.proficiencyBonus");
    if (current && current.length !== gridMaxLevel) {
      setValue(
        "gameplay.proficiencyBonus",
        fitProficiencyBonus(current, gridMaxLevel),
        { shouldDirty: true },
      );
    }
  }, [gridMaxLevel, getValues, setValue]);

  // Event handlers
  const handleFormSubmit: SubmitHandler<SystemFormData> =
    createProtectedSubmitHandler((data) => {
      // Lowering the max level trims bonuses, and the API refuses it while
      // anything is gained above the new max
      const newMaxLevel = data.gameplay?.maxLevel;
      const currentMaxLevel = system.gameplay?.maxLevel;
      if (
        newMaxLevel !== undefined &&
        currentMaxLevel !== undefined &&
        newMaxLevel < currentMaxLevel &&
        !window.confirm(
          `Lower the max level from ${currentMaxLevel} to ${newMaxLevel}? Proficiency bonuses for levels above ${newMaxLevel} are removed. The save is refused if any role features, race traits or lineage options are above it.`,
        )
      ) {
        return;
      }
      // Ensure languages have correct order based on array position
      if (data.gameplay?.languages) {
        data.gameplay.languages = data.gameplay.languages.map(
          (lang, index) => ({
            ...lang,
            order: index,
          }),
        );
      }
      onSubmit(systemFormToSaveData(data));
    });

  // Computed values
  const showDeleteButton = onDelete && systemSlug && system.name;
  const isNewSystem = !system.name;
  const title = isNewSystem ? "Create New System" : `Edit ${system.name}`;
  const submitButtonText = isUpdating
    ? isNewSystem
      ? "Creating..."
      : "Saving..."
    : isNewSystem
      ? "Create System"
      : "Save Changes";

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={system.slug}
        onDelete={showDeleteButton ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={system.name}
        entityType="system"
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
          transition: "opacity 0.2s ease",
        }}
      >
        <div className="content__main">
          {saveProblems.length > 0 && (
            <Alert status="error" heading="The system wasn't saved">
              {saveProblems.length === 1 ? (
                saveProblems[0]
              ) : (
                <ul className="admin-system-form__problems">
                  {saveProblems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              )}
            </Alert>
          )}
          {/* Basic Information */}
          <Input
            type="text"
            placeholder="Enter system name..."
            label="System Name"
            variant="lg"
            {...register("name", { required: "System name is required" })}
          />

          <TextEditor
            control={control}
            defaultValue={system.introduction?.introduction || ""}
            name="introduction.introduction"
            label="Introduction"
            placeholder="Enter system introduction..."
          />

          {/* Naming: what this system calls its entities (display only;
              empty fields use the defaults) */}
          <FormGroup>
            <Label description="What this system calls things, e.g. Species, Class, Stamina. Leave empty for the defaults; a singular alone gets an s for its plural.">
              Naming
            </Label>
            {LABEL_FIELDS.map(({ entity, singular, plural }) => (
              <FormRow key={entity} columns={2}>
                <Input
                  type="text"
                  label={`${singular} (singular)`}
                  placeholder={singular}
                  maxLength={30}
                  {...register(`labels.${entity}.singular`)}
                />
                <Input
                  type="text"
                  label={`${singular} (plural)`}
                  placeholder={plural}
                  maxLength={30}
                  {...register(`labels.${entity}.plural`)}
                />
              </FormRow>
            ))}
          </FormGroup>

          {/* Abilities and skills have their own pages */}
          {systemSlug && (
            <FormGroup>
              <Label>Abilities and Skills</Label>
              <p>
                Edited on their own pages:{" "}
                <Link to={`/admin/systems/${systemSlug}/abilities`}>
                  Abilities
                </Link>{" "}
                and{" "}
                <Link to={`/admin/systems/${systemSlug}/skills`}>Skills</Link>.
              </p>
            </FormGroup>
          )}

          {/* Gameplay settings roles build on (an existing system has its
              abilities and max level) */}
          {!isNewSystem && (
            <>
              <Select
                id="system-hit-point-ability"
                label="Hit Point Ability"
                options={[
                  { value: "", label: "None" },
                  ...(system.gameplay?.abilities ?? []).map((ability) => ({
                    value: ability.id,
                    label: ability.name,
                  })),
                ]}
                {...register("gameplay.hitPointAbility")}
              />
              <FormGroup>
                <Label description="The die sizes roles can have, and how characters gain hit points. A die a role has can't be removed.">
                  Hit Points
                </Label>
                <Input
                  type="text"
                  label="Hit Dice"
                  placeholder="4, 6, 8, 10, 12"
                  error={!!errors.gameplay?.hitDice}
                  {...register("gameplay.hitDice", { validate: validateHitDice })}
                />
                {errors.gameplay?.hitDice && (
                  <span className="admin-system-form__error">{errors.gameplay.hitDice.message}</span>
                )}
                <FormRow columns={3}>
                  <Select
                    id="system-hit-points-first-level"
                    label="At Level 1"
                    options={[
                      { value: "max", label: "The die's maximum" },
                      { value: "average", label: "The die's average" },
                      { value: "roll", label: "A roll of the die" },
                    ]}
                    {...register("gameplay.hitPoints.firstLevel")}
                  />
                  <Select
                    id="system-hit-points-per-level"
                    label="Each Later Level"
                    options={[
                      { value: "either", label: "A roll or the average" },
                      { value: "average", label: "The die's average" },
                      { value: "roll", label: "A roll of the die" },
                    ]}
                    {...register("gameplay.hitPoints.perLevel")}
                  />
                  <Input
                    type="number"
                    label="Fixed Per Level (Optional)"
                    description="Gained at each later level instead of the die"
                    min={1}
                    max={HIT_POINTS_FIXED_MAX}
                    step={1}
                    error={!!errors.gameplay?.hitPoints?.perLevelFixed}
                    {...register("gameplay.hitPoints.perLevelFixed", {
                      validate: (value) =>
                        !value.trim() ||
                        (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= HIT_POINTS_FIXED_MAX) ||
                        `Enter a whole number from 1 to ${HIT_POINTS_FIXED_MAX}, or leave it empty`,
                    })}
                  />
                </FormRow>
                {errors.gameplay?.hitPoints?.perLevelFixed && (
                  <span className="admin-system-form__error">{errors.gameplay.hitPoints.perLevelFixed.message}</span>
                )}
              </FormGroup>
              <Input
                type="number"
                label="Max Level"
                description={`The highest character level, from ${MAX_LEVEL_MIN} to ${MAX_LEVEL_MAX}.`}
                min={MAX_LEVEL_MIN}
                max={MAX_LEVEL_MAX}
                step={1}
                error={!!errors.gameplay?.maxLevel}
                {...register("gameplay.maxLevel", {
                  valueAsNumber: true,
                  validate: (value) =>
                    isMaxLevel(value) ||
                    `Max level must be a whole number from ${MAX_LEVEL_MIN} to ${MAX_LEVEL_MAX}`,
                })}
              />
              {errors.gameplay?.maxLevel && (
                <span className="admin-system-form__error">
                  {errors.gameplay.maxLevel.message}
                </span>
              )}
              <ProficiencyBonusField
                maxLevel={gridMaxLevel}
                register={register}
                setValue={setValue}
                errors={errors}
              />
              <FormGroup>
                <Label description="Whether characters can take levels in more than one role, and the score a role's prerequisite abilities need.">
                  Multiclassing
                </Label>
                <Checkbox
                  id="system-multiclassing-enabled"
                  label="Allow multiclassing"
                  {...register("gameplay.multiclassing.enabled")}
                />
                {multiclassingEnabled && (
                  <Input
                    type="number"
                    label="Minimum Ability Score"
                    min={MULTICLASS_SCORE_MIN}
                    max={MULTICLASS_SCORE_MAX}
                    step={1}
                    error={!!errors.gameplay?.multiclassing?.minimumScore}
                    {...register("gameplay.multiclassing.minimumScore", {
                      valueAsNumber: true,
                      validate: (value) =>
                        (Number.isInteger(value) &&
                          value >= MULTICLASS_SCORE_MIN &&
                          value <= MULTICLASS_SCORE_MAX) ||
                        `Minimum score must be a whole number from ${MULTICLASS_SCORE_MIN} to ${MULTICLASS_SCORE_MAX}`,
                    })}
                  />
                )}
                {errors.gameplay?.multiclassing?.minimumScore && (
                  <span className="admin-system-form__error">
                    {errors.gameplay.multiclassing.minimumScore.message}
                  </span>
                )}
              </FormGroup>

              <CurrenciesField
                control={control}
                register={register}
                setValue={setValue}
                getValues={getValues}
                errors={errors}
              />

              <FormGroup>
                <Label description="Distances (speeds, ranges, areas, class table distances), long distances (ranges such as 500 miles) and weights (equipment). Text uses the name in compounds (a 20-foot-radius Sphere) and the plural for amounts (100 feet long).">
                  Units
                </Label>
                <FormRow columns={3}>
                  {UNIT_KINDS.filter(({ kind }) => kind !== "longDistance" || hasLongDistance).map(({ kind, label, placeholders }) => (
                    <React.Fragment key={kind}>
                      <Input
                        type="text"
                        label={label}
                        placeholder={placeholders[0]}
                        maxLength={UNIT_NAME_MAX_LENGTH}
                        {...register(`gameplay.units.${kind}.name`, {
                          validate: (name) => name.trim().length > 0 || "A unit needs a name",
                        })}
                      />
                      <Input
                        type="text"
                        label="Plural"
                        placeholder={placeholders[1]}
                        maxLength={UNIT_NAME_MAX_LENGTH}
                        {...register(`gameplay.units.${kind}.plural`, {
                          validate: (plural) => plural.trim().length > 0 || "A unit needs a plural",
                        })}
                      />
                      <Input
                        type="text"
                        label="Abbreviation"
                        placeholder={placeholders[2]}
                        maxLength={ABBREVIATION_MAX_LENGTH}
                        {...register(`gameplay.units.${kind}.abbreviation`, {
                          validate: (abbreviation) =>
                            abbreviation.trim().length > 0 || "A unit needs an abbreviation",
                        })}
                      />
                    </React.Fragment>
                  ))}
                </FormRow>
                <Checkbox
                  id="system-long-distance"
                  label="Has a long distance unit"
                  {...register("gameplay.units.hasLongDistance")}
                />
                {hasLongDistance && (
                  <Input
                    type="number"
                    label={`One ${longDistanceName || "long distance unit"} in ${distancePlural || "distance units"}`}
                    min={PER_DISTANCE_MIN}
                    max={PER_DISTANCE_MAX}
                    {...register("gameplay.units.longDistance.perDistance", {
                      validate: (value) => {
                        const number = Number(value);
                        return (
                          (Number.isInteger(number) && number >= PER_DISTANCE_MIN && number <= PER_DISTANCE_MAX) ||
                          `A whole number from ${PER_DISTANCE_MIN} to ${PER_DISTANCE_MAX}`
                        );
                      },
                    })}
                  />
                )}
                {UNIT_KINDS.map(({ kind }) => {
                  const error = errors.gameplay?.units?.[kind];
                  const message =
                    error?.name?.message ??
                    error?.plural?.message ??
                    error?.abbreviation?.message ??
                    (kind === "longDistance" ? errors.gameplay?.units?.longDistance?.perDistance?.message : undefined);
                  return message ? (
                    <span key={kind} className="admin-system-form__error">
                      {message}
                    </span>
                  ) : null;
                })}
              </FormGroup>
            </>
          )}

          {/* Languages Section */}
          <LanguagesFieldArray
            fields={languageFields}
            register={register}
            remove={removeLanguage}
            append={appendLanguage}
            move={moveLanguage}
            control={control}
            categories={languageCategories}
            words={{ singular: getLabel(system, "language"), plural: getLabel(system, "language", { plural: true }) }}
          />

          {/* Every character knows these (2024: Common, plus 2 Standard languages) */}
          {!isNewSystem && (
            <Controller
              control={control}
              name="gameplay.startingLanguages"
              rules={{ validate: (grants) => validateProficiencyGrants(grants ?? []) }}
              render={({ field, fieldState: { error } }) => (
                <FormGroup>
                  <ProficiencyGrantsField
                    id="starting-languages"
                    value={field.value ?? []}
                    onChange={field.onChange}
                    sources={proficiencySources}
                    categories={["language"]}
                    label="Starting Languages"
                    description="The languages every character knows, from the list above."
                    addLabel="+ Add Starting Languages"
                  />
                  {error && <span className="admin-system-form__error">{error.message}</span>}
                </FormGroup>
              )}
            />
          )}
        </div>

        <aside className="content__sidebar">
          {/* System Details */}
          <FormGroup>
            <Label>System Details</Label>
            <Card>
              <FormDetails>
                {!isNewSystem && (
                  <div className="form-date-wrapper">
                    <FormDate label="Created at" date={system.createdAt} />
                    <FormDate label="Updated at" date={system.updatedAt} />
                  </div>
                )}

                <Button
                  id="primary-save-button"
                  disabled={isUpdating}
                  type="submit"
                  trailingIcon={<IconD20 className="w-5 h-5" />}
                >
                  {submitButtonText}
                </Button>
              </FormDetails>
            </Card>
          </FormGroup>

          {/* Media */}
          <MediaLibraryImageField
            type="background"
            label="Background Image"
            description="Single background image for this system"
            isMultiple={false}
            maxCount={1}
            fieldKey="backgroundImageId"
          />

          <MediaLibraryImageField
            type="thumbnail"
            label="Thumbnail Image"
            description="Small thumbnail image for header navigation"
            isMultiple={false}
            maxCount={1}
            fieldKey="introduction.thumbnailImageId"
          />
        </aside>
      </Form>
    </div>
  );
};
