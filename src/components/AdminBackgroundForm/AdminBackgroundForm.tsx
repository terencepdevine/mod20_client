import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { BackgroundInput, BackgroundType, SystemType } from "@mod20/types";
import { Button } from "@mds/ui";

import { AbilityScoreIncreaseField } from "../AbilityScoreIncreaseField";
import Card from "../Card/Card";
import ContentTitle from "../ContentTitle/ContentTitle";
import { DownloadableFiles } from "../DownloadableFiles/DownloadableFiles";
import { FeatGrantsField } from "../FeatGrantsField";
import { FeaturesSection } from "../FeaturesSection";
import Form from "../Form/Form";
import { FormDate } from "../FormDate/FormDate";
import FormDetails from "../FormDetails/FormDetails";
import FormGroup from "../FormGroup/FormGroup";
import IconD20 from "../IconD20/IconD20";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { MediaLibraryImageField } from "../MediaLibrary";
import { ProficiencyGrantsField } from "../ProficiencyGrantsField";
import { StartingEquipmentField } from "../StartingEquipmentField";
import TextEditor from "../TextEditor/TextEditor";
import { useEquipmentList } from "../../hooks/useEquipmentList";
import { useProficiencySources } from "../../hooks/useProficiencySources";
import {
  BACKGROUND_ABILITY_SCORE_INCREASE,
  BACKGROUND_NAME_MAX_LENGTH,
  BACKGROUND_NAME_MIN_LENGTH,
  BackgroundFormData,
  backgroundFormToInput,
  createBackgroundFormData,
} from "../../types/backgroundForm";
import { validateAbilityScoreIncrease } from "../../types/featForm";
import { validateStartingEquipment } from "../../types/startingEquipmentForm";
import { validateFeatGrants } from "../../utils/featGrants";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";
import { getBackgroundLabel } from "../../utils/systemLabels";
import "./AdminBackgroundForm.scss";

interface AdminBackgroundFormProps {
  background?: BackgroundType; // None for a new background
  system: SystemType;
  isUpdating: boolean;
  // Set while a save is in flight, so the form doesn't reset to stale data
  optimisticData: { name?: string } | null;
  onSubmit: (input: BackgroundInput) => void;
  onDelete?: () => void;
  isDeleting?: boolean;
  onRefetch?: () => void; // After its features change
}

/**
 * Creates or edits a background (2024 rules): name, introduction, an ability
 * score increase, feat grants (an Origin feat), proficiency grants (skills
 * and a tool), starting equipment, images and character sheets, and, once
 * saved, its features (a special feature, as in 2014 or homebrew; no levels)
 */
export const AdminBackgroundForm: React.FC<AdminBackgroundFormProps> = ({
  background,
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  onDelete,
  isDeleting = false,
  onRefetch,
}) => {
  const { displayCurrency } = system.gameplay;
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BackgroundFormData>({ defaultValues: createBackgroundFormData(background, displayCurrency) });

  // Reload when the saved background changes (after a save)
  useEffect(() => {
    if (background && !optimisticData) reset(createBackgroundFormData(background, displayCurrency));
  }, [background, optimisticData, displayCurrency, reset]);

  // What proficiency grants can offer: the system's skills, languages, lists and groups
  const proficiencySources = useProficiencySources(system);
  // Items starting equipment can offer
  const { data: equipment = [] } = useEquipmentList(system.slug);
  const abilities = system.gameplay.abilities ?? [];

  const submit = handleSubmit((data) => onSubmit(backgroundFormToInput(data)));

  const label = getBackgroundLabel(system);
  const lower = getBackgroundLabel(system, { lowercase: true });
  const isNew = !background;
  const title = background ? `Edit ${background.name}` : `New ${label}`;
  const submitButtonText = isUpdating
    ? isNew
      ? "Creating..."
      : "Saving..."
    : isNew
      ? `Create ${label}`
      : `Save ${label}`;

  return (
    <div className="content-wrap admin-background-form">
      <ContentTitle
        onDelete={background && onDelete ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={background?.name}
        entityType={lower}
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
            placeholder={`Enter ${lower} name...`}
            label="Name"
            variant="lg"
            maxLength={BACKGROUND_NAME_MAX_LENGTH}
            error={!!errors.name}
            {...register("name", {
              validate: (name) =>
                (name.trim().length >= BACKGROUND_NAME_MIN_LENGTH && name.trim().length <= BACKGROUND_NAME_MAX_LENGTH) ||
                `A name has ${BACKGROUND_NAME_MIN_LENGTH} to ${BACKGROUND_NAME_MAX_LENGTH} characters`,
            })}
          />
          {errors.name && <span className="admin-background-form__error">{errors.name.message}</span>}

          <TextEditor
            control={control}
            defaultValue={background?.introduction}
            name="introduction"
            label="Introduction"
            placeholder={`Describe the ${lower}...`}
          />

          <Controller
            control={control}
            name="abilityScoreIncrease"
            rules={{ validate: (value) => (value ? validateAbilityScoreIncrease(value) : true) }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <AbilityScoreIncreaseField
                  id="background-asi"
                  value={field.value}
                  onChange={field.onChange}
                  abilities={abilities}
                  initialValue={BACKGROUND_ABILITY_SCORE_INCREASE}
                />
                {error && <span className="admin-background-form__error">{error.message}</span>}
              </FormGroup>
            )}
          />

          {/* 2024: one Origin feat */}
          <Controller
            control={control}
            name="featGrants"
            rules={{ validate: validateFeatGrants }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <FeatGrantsField
                  id="background-feat-grants"
                  systemSlug={system.slug}
                  value={field.value}
                  onChange={field.onChange}
                  abilities={abilities}
                  columns={[]}
                />
                {error && <span className="admin-background-form__error">{error.message}</span>}
              </FormGroup>
            )}
          />

          {/* 2024: two skills and a tool */}
          <Controller
            control={control}
            name="proficiencies"
            rules={{ validate: validateProficiencyGrants }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <ProficiencyGrantsField
                  id="background"
                  value={field.value}
                  onChange={field.onChange}
                  sources={proficiencySources}
                  description="Proficiencies this grants, such as two skills and a tool."
                />
                {error && <span className="admin-background-form__error">{error.message}</span>}
              </FormGroup>
            )}
          />

          {/* 2024: "(A) items and some GP; or (B) 50 GP" */}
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
                  displayCurrency={displayCurrency}
                  error={error?.message}
                />
              </FormGroup>
            )}
          />

          {/* A special feature (2014 rules, homebrew); no levels */}
          {background && (
            <FeaturesSection
              features={background.features ?? []}
              owner={{ systemSlug: system.slug, backgroundSlug: background.slug }}
              maxLevel={system.gameplay.maxLevel}
              columns={[]}
              abilities={abilities}
              proficiencySources={proficiencySources}
              onFeaturesChange={() => onRefetch?.()}
            />
          )}
        </div>

        <aside className="content__sidebar">
          <FormGroup>
            <Label>{label} Details</Label>
            <Card>
              <FormDetails>
                {background && (
                  <div className="form-date-wrapper">
                    <FormDate label="Created at" date={background.createdAt} />
                    <FormDate label="Updated at" date={background.updatedAt} />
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

          <MediaLibraryImageField
            type="gallery"
            label="Images"
            description={`Images of this ${lower}`}
            isMultiple={true}
            maxCount={9}
            fieldKey="images"
          />

          <MediaLibraryImageField
            type="background"
            label="Background Image"
            description={`Single background image for this ${lower}`}
            isMultiple={false}
            maxCount={1}
            fieldKey="backgroundImageId"
          />

          {/* Character sheets: picked from the library or uploaded */}
          <Controller
            control={control}
            name="characterSheets"
            render={({ field }) => (
              <DownloadableFiles
                systemId={system.id}
                value={field.value}
                onChange={field.onChange}
                label="Character Sheets"
                description="Select PDF character sheets from library or upload new ones"
              />
            )}
          />
        </aside>
      </Form>
    </div>
  );
};
