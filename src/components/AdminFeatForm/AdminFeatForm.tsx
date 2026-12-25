import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { FeatInput, FeatType, SystemType } from "@mod20/types";
import { Button } from "@mds/ui";

import { AbilityScoreIncreaseField } from "../AbilityScoreIncreaseField";
import Card from "../Card/Card";
import Checkbox from "../Checkbox/Checkbox";
import ContentTitle from "../ContentTitle/ContentTitle";
import { FeatPrerequisitesField } from "../FeatPrerequisitesField";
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
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import { useFeats } from "../../hooks/useFeats";
import { useProficiencySources } from "../../hooks/useProficiencySources";
import { useSystemLists } from "../../hooks/useSystemList";
import {
  createFeatFormData,
  FEAT_NAME_MAX_LENGTH,
  FEAT_NAME_MIN_LENGTH,
  FeatFormData,
  featFormToInput,
  validateAbilityScoreIncrease,
  validateFeatPrerequisites,
} from "../../types/featForm";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";
import { getFeatLabel } from "../../utils/systemLabels";
import "./AdminFeatForm.scss";

// The system lists the form picks from, loaded together
const FEAT_FORM_LISTS = ["feat-categories", "weapon-proficiencies", "armor-proficiencies", "tool-proficiencies"] as const;

interface AdminFeatFormProps {
  feat?: FeatType; // None for a new feat
  system: SystemType;
  isUpdating: boolean;
  // Set while a save is in flight, so the form doesn't reset to stale data
  optimisticData: { name?: string } | null;
  onSubmit: (input: FeatInput) => void;
  onDelete?: () => void;
  isDeleting?: boolean;
  onRefetch?: () => void; // After its features change
}

/**
 * Creates or edits a feat: name, category, benefits text, whether it is
 * repeatable, an ability score increase, prerequisites, proficiency grants,
 * images and, once saved, its features (uses, choices, grants; no levels)
 */
export const AdminFeatForm: React.FC<AdminFeatFormProps> = ({
  feat,
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  onDelete,
  isDeleting = false,
  onRefetch,
}) => {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FeatFormData>({ defaultValues: createFeatFormData(feat) });

  // Reload when the saved feat changes (after a save)
  useEffect(() => {
    if (feat && !optimisticData) reset(createFeatFormData(feat));
  }, [feat, optimisticData, reset]);

  const { lists, isPending: categoriesPending } = useSystemLists(system.slug, FEAT_FORM_LISTS);
  const {
    "feat-categories": categories,
    "weapon-proficiencies": weaponProficiencies,
    "armor-proficiencies": armorProficiencies,
    "tool-proficiencies": toolProficiencies,
  } = lists;
  const { data: allFeats = [] } = useFeats(system.slug);
  // What proficiency grants can offer: the system's skills, languages, lists and groups
  const proficiencySources = useProficiencySources(system);
  const abilities = system.gameplay.abilities ?? [];

  const submit = handleSubmit((data) => onSubmit(featFormToInput(data)));

  const featLabel = getFeatLabel(system);
  const featLower = getFeatLabel(system, { lowercase: true });
  const isNew = !feat;
  const title = feat ? `Edit ${feat.name}` : `New ${featLabel}`;
  const submitButtonText = isUpdating
    ? isNew
      ? "Creating..."
      : "Saving..."
    : isNew
      ? `Create ${featLabel}`
      : `Save ${featLabel}`;

  return (
    <div className="content-wrap admin-feat-form">
      <ContentTitle
        onDelete={feat && onDelete ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={feat?.name}
        entityType={featLower}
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
            placeholder={`Enter ${featLower} name...`}
            label="Name"
            variant="lg"
            maxLength={FEAT_NAME_MAX_LENGTH}
            error={!!errors.name}
            {...register("name", {
              validate: (name) =>
                (name.trim().length >= FEAT_NAME_MIN_LENGTH && name.trim().length <= FEAT_NAME_MAX_LENGTH) ||
                `A name has ${FEAT_NAME_MIN_LENGTH} to ${FEAT_NAME_MAX_LENGTH} characters`,
            })}
          />
          {errors.name && <span className="admin-feat-form__error">{errors.name.message}</span>}

          {/* Rendered once the categories load, so the select shows the stored one */}
          {!categoriesPending && (
            <Select
              id="feat-category"
              label="Category"
              placeholder="Choose a category"
              options={categories.map((category) => ({ value: category.id, label: category.name }))}
              {...register("category", { required: "Choose a category" })}
            />
          )}
          {errors.category && <span className="admin-feat-form__error">{errors.category.message}</span>}

          <Checkbox
            id="feat-repeatable"
            label="Repeatable (can be taken more than once)"
            {...register("repeatable")}
          />

          <TextEditor
            control={control}
            defaultValue={feat?.introduction}
            name="introduction"
            label="Benefits"
            placeholder={`Describe the ${featLower} and its benefits...`}
          />

          <Controller
            control={control}
            name="abilityScoreIncrease"
            rules={{ validate: (value) => (value ? validateAbilityScoreIncrease(value) : true) }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <AbilityScoreIncreaseField
                  id="feat-asi"
                  value={field.value}
                  onChange={field.onChange}
                  abilities={abilities}
                />
                {error && <span className="admin-feat-form__error">{error.message}</span>}
              </FormGroup>
            )}
          />

          <Controller
            control={control}
            name="prerequisites"
            rules={{ validate: (value) => validateFeatPrerequisites(value, system.gameplay.maxLevel) }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <FeatPrerequisitesField
                  id="feat-prerequisites"
                  value={field.value}
                  onChange={field.onChange}
                  maxLevel={system.gameplay.maxLevel}
                  abilities={abilities}
                  feats={allFeats.filter((other) => other.id !== feat?.id)}
                  proficiencyLists={[
                    { label: "Weapons", items: weaponProficiencies },
                    { label: "Armor", items: armorProficiencies },
                    { label: "Tools", items: toolProficiencies },
                  ]}
                />
                {error && <span className="admin-feat-form__error">{error.message}</span>}
              </FormGroup>
            )}
          />

          <Controller
            control={control}
            name="proficiencies"
            rules={{ validate: validateProficiencyGrants }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <ProficiencyGrantsField
                  id="feat"
                  value={field.value}
                  onChange={field.onChange}
                  sources={proficiencySources}
                />
                {error && <span className="admin-feat-form__error">{error.message}</span>}
              </FormGroup>
            )}
          />

          {/* Benefits with uses, choices or grants; a feat's have no level */}
          {feat && (
            <FeaturesSection
              features={feat.features ?? []}
              owner={{ systemSlug: system.slug, featSlug: feat.slug }}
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
            <Label>{featLabel} Details</Label>
            <Card>
              <FormDetails>
                {feat && (
                  <div className="form-date-wrapper">
                    <FormDate label="Created at" date={feat.createdAt} />
                    <FormDate label="Updated at" date={feat.updatedAt} />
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
            description={`Images of this ${featLower}`}
            isMultiple={true}
            maxCount={9}
            fieldKey="images"
          />
        </aside>
      </Form>
    </div>
  );
};
