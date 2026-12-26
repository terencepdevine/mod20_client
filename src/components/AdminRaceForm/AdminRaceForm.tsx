import React, { useEffect } from "react";
import { useForm, SubmitHandler, useFieldArray, Controller } from "react-hook-form";

import {
  RaceFormData,
  AdminRaceFormProps,
  CONDITION_DEFENSE_LABELS,
  DAMAGE_DEFENSE_LABELS,
  createRaceFormData,
} from "../../types/adminTypes";
import { createParentRaceOptions } from "../../utils/raceUtils";
import { useFormSubmissionProtection } from "../../hooks/useFormSubmissionProtection";
import { useSystemLists } from "../../hooks/useSystemList";
import { useProficiencySources } from "../../hooks/useProficiencySources";
import { useQuery } from "@tanstack/react-query";
import { raceQuery } from "../../loaders/raceLoader";
import { htmlToText } from "../../utils/htmlUtils";
import { sizeDetailText } from "../../utils/sizeText";
import { getRaceLabel } from "../../utils/systemLabels";

import { Button } from "@mds/ui";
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
import Textarea from "../Textarea/Textarea";
import { MediaLibraryImageField } from "../MediaLibrary";
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import FormDetails from "../FormDetails/FormDetails";
import { TraitsSection } from "../TraitsSection/TraitsSection";
import { RaceSensesField } from "../RaceSensesField";
import { RaceDefensesField } from "../RaceDefensesField";
import { LoreSection } from "../LoreSection";
import { LineagesSection } from "../LineagesSection";
import { MovementSection } from "../MovementSection";
import { createTrait } from "../../services/apiTrait";
import { DownloadableFiles } from "../DownloadableFiles/DownloadableFiles";
import { useRaces } from "../../hooks/useRaces";
import "./AdminRaceForm.scss";

// The system lists the form's fields pick from, loaded together
const RACE_FORM_LISTS = ["creature-types", "sizes", "sense-types", "movement-types", "damage-types", "conditions"] as const;

export const AdminRaceForm: React.FC<AdminRaceFormProps> = ({
  race,
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  systemSlug,
  sectionSlug,
  onDelete,
  isDeleting = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    getValues,
    watch,
    formState: { dirtyFields },
  } = useForm<RaceFormData>({ defaultValues: createRaceFormData(race) });

  // The system's races (parent choices), and the chosen parent loaded in
  // full for its traits and creature type
  const { data: races = [] } = useRaces(system.slug);
  const parentRaceId = watch("parentRace");
  const parentSlug = races.find((systemRace) => systemRace.id === parentRaceId)?.slug;
  const { data: parentRace } = useQuery({
    ...raceQuery(system.slug, parentSlug ?? ""),
    enabled: !!parentSlug,
  });

  // A new subrace starts with its parent's creature type unless one was picked
  useEffect(() => {
    if (race || !parentRace || dirtyFields.creatureType) return;
    setValue("creatureType", parentRace.creatureType.id);
  }, [race, parentRace, dirtyFields.creatureType, setValue]);

  // Parent traits this subrace shows; its own traits can't repeat them
  const hiddenParentTraits = watch("hiddenParentTraits") ?? [];
  const shownParentTraitIds =
    parentRace?.traits
      .map((link) => link.trait.id)
      .filter((id) => !hiddenParentTraits.includes(id)) ?? [];

  // Watch character sheets value
  const characterSheets = watch("characterSheets") || [];

  // The system's lists the form picks from, in one request. Creature types:
  // new races start with the list's default (Humanoid in 5e).
  const { lists, isSuccess: creatureTypesLoaded } = useSystemLists(system.slug, RACE_FORM_LISTS);
  const {
    "creature-types": creatureTypes,
    sizes,
    "sense-types": senseTypes,
    "movement-types": movementTypes,
    "damage-types": damageTypes,
    conditions,
  } = lists;

  // What trait proficiency grants can offer: the system's skills, lists and tool groups
  const proficiencySources = useProficiencySources(system);
  const creatureTypeOptions = creatureTypes.map((item) => ({
    value: item.id,
    label: item.name,
  }));
  useEffect(() => {
    if (race || getValues("creatureType")) return;
    const defaultType = creatureTypes.find((item) => item.isDefault);
    if (defaultType) setValue("creatureType", defaultType.id);
  }, [race, creatureTypes, getValues, setValue]);

  // Traits field array for drag and drop ordering
  const {
    fields: traitsFields,
    append: appendTrait,
    remove: removeTrait,
    move: moveTrait,
  } = useFieldArray({
    control,
    name: "traits",
  });

  // Prevent form field flashing during save operations
  const { createProtectedSubmitHandler } = useFormSubmissionProtection(
    race,
    isUpdating,
    optimisticData,
    reset,
    createRaceFormData,
  );

  // Event handlers
  const handleFormSubmit: SubmitHandler<RaceFormData> =
    createProtectedSubmitHandler((data) => {
      onSubmit(data);
    });

  const handleCharacterSheetsChange = (
    pdfs: Array<{ name: string; fileId: string; orderby: number }>,
  ) => {
    setValue("characterSheets", pdfs, { shouldDirty: true });
  };

  // Computed values
  const showDeleteButton = onDelete && systemSlug && sectionSlug && race;
  const isNewRace = !race;

  // What this system calls races ("Race", "Species", ...) and subraces
  const raceLabel = getRaceLabel(system);
  const raceLower = getRaceLabel(system, { lowercase: true });
  const subraceLower = getRaceLabel(system, { sub: true, lowercase: true });
  const subracesLower = getRaceLabel(system, { sub: true, plural: true, lowercase: true });

  const title = race ? `Edit ${race.name}` : `Create New ${raceLabel}`;
  const submitButtonText = isUpdating
    ? isNewRace
      ? "Creating..."
      : `Updating ${raceLabel}...`
    : isNewRace
      ? `Create ${raceLabel}`
      : `Update ${raceLabel}`;

  // Parent race options (only base races, excluding current race)
  const parentRaceOptions = createParentRaceOptions(races, race?.id);

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={system?.slug}
        sectionSlug={race?.slug}
        sectionType="races"
        onDelete={showDeleteButton ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={race?.name}
        entityType={raceLower}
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
          {/* Basic Information */}
          <Input
            type="text"
            placeholder={`Enter ${raceLower} name...`}
            label={`${raceLabel} Name`}
            variant="lg"
            {...register("name", { required: `${raceLabel} name is required` })}
          />

          {/* Parent Race Selector (subraces are one level deep) */}
          <FormGroup>
            <Select
              label={`Parent ${raceLabel} (Optional)`}
              placeholder={`Select parent ${raceLower} for variant/${subraceLower}`}
              options={parentRaceOptions}
              disabled={!!race?.subraces.length}
              {...register("parentRace", {
                // Hidden traits belong to one parent
                onChange: () => setValue("hiddenParentTraits", []),
              })}
            />
            {!!race?.subraces.length && (
              <p className="admin-race-form__hint">
                {race.name} has {subracesLower} (
                {race.subraces.map((subrace) => subrace.name).join(", ")}), so it
                can't become a {subraceLower} itself.
              </p>
            )}
          </FormGroup>

          {/* Parent traits: shown on this subrace unless hidden */}
          {parentRace && parentRace.traits.length > 0 && (
            <FormGroup>
              <Label description={`Traits this ${subraceLower} gets from its parent. Untick one to hide it, for example to replace it with its own version.`}>
                Traits from {parentRace.name}
              </Label>
              <Controller
                control={control}
                name="hiddenParentTraits"
                render={({ field }) => (
                  <div className="admin-race-form__parent-traits">
                    {parentRace.traits.map((link) => {
                      const hidden = field.value?.includes(link.trait.id) ?? false;
                      return (
                        <Checkbox
                          key={link.trait.id}
                          id={`parent-trait-${link.trait.id}`}
                          label={link.trait.name}
                          checked={!hidden}
                          onChange={(event) =>
                            field.onChange(
                              event.target.checked
                                ? (field.value ?? []).filter(
                                    (id) => id !== link.trait.id,
                                  )
                                : [...(field.value ?? []), link.trait.id],
                            )
                          }
                        />
                      );
                    })}
                  </div>
                )}
              />
            </FormGroup>
          )}

          <TextEditor
            control={control}
            defaultValue={race?.introduction}
            name="introduction"
            label="Introduction"
            placeholder={`Enter ${raceLower} introduction...`}
          />

          {/* Movement: types from the system list, a speed or "equal to" */}
          <MovementSection
            control={control}
            register={register}
            setValue={setValue}
            movementTypes={movementTypes}
          />

          {/* Physical Attributes */}
          <FormRow columns={5}>
            {/* Rendered once the list has loaded, so the select can show the stored value */}
            {creatureTypesLoaded && (
              <Select
                placeholder="Select creature type"
                label="Creature Type"
                options={creatureTypeOptions}
                {...register("creatureType", {
                  required: "Creature type is required",
                })}
              />
            )}
          </FormRow>

          {/* Size: every size members of this race can be, from the system's list */}
          <FormGroup>
            <Label description={`Pick every size a member of this ${raceLower} can be. With more than one, the size is chosen when the ${raceLower} is picked.`}>
              Size
            </Label>
            <Controller
              control={control}
              name="size.options"
              render={({ field }) => (
                <div className="admin-race-form__size-options">
                  {sizes.map((item) => (
                    <Checkbox
                      key={item.id}
                      id={`size-option-${item.id}`}
                      label={item.name}
                      description={[
                        sizeDetailText(item, system.gameplay.units.distance),
                        htmlToText(item.description),
                      ]
                        .filter(Boolean)
                        .join(". ")}
                      checked={field.value?.includes(item.id) ?? false}
                      onChange={(event) => {
                        const selected = new Set(field.value ?? []);
                        if (event.target.checked) selected.add(item.id);
                        else selected.delete(item.id);
                        // Keep the list's own order (smallest to largest)
                        field.onChange(
                          sizes
                            .filter((size) => selected.has(size.id))
                            .map((size) => size.id),
                        );
                      }}
                    />
                  ))}
                </div>
              )}
            />
            <Textarea
              label="Size Description (Optional)"
              placeholder="For example: about 4 to 7 feet tall"
              rows={2}
              {...register("size.description")}
            />
          </FormGroup>

          {/* Senses: shared rules from the system list, range per race */}
          <RaceSensesField
            control={control}
            register={register}
            senseTypes={senseTypes}
          />

          {/* Defenses: damage types and conditions from the system lists */}
          <RaceDefensesField
            control={control}
            register={register}
            name="damageDefenses"
            label="Damage Defenses"
            description={`Damage types this ${raceLower} resists, is immune to or is vulnerable to. A ${subraceLower} with none shows its parent's.`}
            itemLabel="Damage type"
            items={damageTypes}
            listLabels={DAMAGE_DEFENSE_LABELS}
            emptyHint="This system has no damage types yet. Add them under Lists → Damage Types."
          />
          <RaceDefensesField
            control={control}
            register={register}
            name="conditionDefenses"
            label="Condition Defenses"
            description={`Conditions this ${raceLower} has advantage on saving throws against, or is immune to. A ${subraceLower} with none shows its parent's.`}
            itemLabel="Condition"
            items={conditions}
            listLabels={CONDITION_DEFENSE_LABELS}
            emptyHint="This system has no conditions yet. Add them under Lists → Conditions."
          />

          {/* Traits Section */}
          <TraitsSection
            fields={traitsFields}
            register={register}
            remove={removeTrait}
            append={appendTrait}
            move={moveTrait}
            systemSlug={system.slug}
            maxLevel={system.gameplay.maxLevel}
            inheritedTraitIds={shownParentTraitIds}
            proficiencySources={proficiencySources}
            abilities={system.gameplay.abilities ?? []}
            control={control}
            onCreateTrait={(traitData) => createTrait(system.slug, traitData)}
          />

          {/* Lineages: small in-page choices shown as tables */}
          <LineagesSection
            control={control}
            register={register}
            systemSlug={system.slug}
            abilities={system.gameplay.abilities ?? []}
            maxLevel={system.gameplay.maxLevel}
            damageTypes={damageTypes}
            senseTypes={senseTypes}
            movementTypes={movementTypes}
            proficiencySources={proficiencySources}
          />

          {/* Lore: titled rich-text sections (flavour, not mechanics) */}
          <LoreSection control={control} register={register} />

          {/* Features Description */}
          <TextEditor
            control={control}
            defaultValue={race?.features_description}
            name="features_description"
            label="Features Description"
            placeholder={`Enter a description of the features for this ${raceLower}...`}
          />
        </div>

        <aside className="content__sidebar">
          <div className="content__sidebar-inner">
            <FormGroup>
              <Label>{raceLabel} Details</Label>
              <Card>
                <FormDetails>
                  {race && (
                    <div className="form-date-wrapper">
                      <FormDate label="Created at" date={race.createdAt} />
                      <FormDate label="Updated at" date={race.updatedAt} />
                    </div>
                  )}

                  {/* Actions */}
                  <Button
                    id="primary-save-button"
                    disabled={isUpdating}
                    variant="primary"
                    type="submit"
                    trailingIcon={<IconD20 className="w-5 h-5" />}
                  >
                    {submitButtonText}
                  </Button>
                </FormDetails>
              </Card>
            </FormGroup>

            {/* Media */}
            <FormGroup>
              <MediaLibraryImageField
                type="background"
                label="Background Image"
                description={`Single background image for this ${raceLower}`}
                isMultiple={false}
                maxCount={1}
                fieldKey="backgroundImageId"
              />
            </FormGroup>

            <FormGroup>
              <MediaLibraryImageField
                type="gallery"
                label="Featured Images"
                description={`Multiple images that represent this ${raceLower}`}
                isMultiple={true}
                maxCount={9}
                fieldKey="images"
              />
            </FormGroup>

            {/* Character Sheets */}
            {!isNewRace && system?.id && (
              <DownloadableFiles
                systemId={system.id}
                value={characterSheets}
                onChange={handleCharacterSheetsChange}
                label="Character Sheets"
                description="Select PDF character sheets from library or upload new ones"
              />
            )}
          </div>
        </aside>
      </Form>
    </div>
  );
};
