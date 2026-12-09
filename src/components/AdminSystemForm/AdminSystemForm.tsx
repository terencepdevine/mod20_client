import React from "react";
import { useForm, useFieldArray, SubmitHandler } from "react-hook-form";
import { TrashIcon } from "@heroicons/react/16/solid";

import {
  SystemFormData,
  AdminSystemFormProps,
  createSystemFormData,
} from "../../types/adminTypes";
import { useFormSubmissionProtection } from "../../hooks/useFormSubmissionProtection";

// Components
import AbilityScoresSection from "../AbilityScoresSection";
import { LanguagesFieldArray } from "../LanguagesFieldArray";
import Button from "../Button/Button";
import Card from "../Card/Card";
import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import { FormDate } from "../FormDate/FormDate";
import FormGroup from "../FormGroup/FormGroup";
import IconD20 from "../IconD20/IconD20";
import Input from "../Input/Input";
import Label from "../Label/Label";
import { MediaLibraryImageField } from "../MediaLibrary/MediaLibraryImageField";
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import FormDetails from "../FormDetails/FormDetails";
import FormRow from "../FormRow/FormRow";

export const AdminSystemForm: React.FC<AdminSystemFormProps> = ({
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  formatAbilitiesForForm,
  formatSkillsForForm,
  formatLanguagesForForm,
  systemSlug,
  onDelete,
  isDeleting = false,
}) => {
  // Form setup
  const { register, handleSubmit, control, reset, setValue } =
    useForm<SystemFormData>();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "gameplay.abilities",
  });
  const {
    fields: skillFields,
    append: appendSkill,
    remove: removeSkill,
  } = useFieldArray({
    control,
    name: "gameplay.skills",
  });
  const {
    fields: languageFields,
    append: appendLanguage,
    remove: removeLanguage,
    move: moveLanguage,
  } = useFieldArray({
    control,
    name: "gameplay.languages",
  });

  // Prevent form field flashing during save operations
  const { createProtectedSubmitHandler } = useFormSubmissionProtection(
    system,
    isUpdating,
    optimisticData,
    reset,
    (sys) =>
      createSystemFormData(
        sys,
        formatAbilitiesForForm,
        formatSkillsForForm,
        formatLanguagesForForm,
      ),
  );

  // Event handlers
  const handleFormSubmit: SubmitHandler<SystemFormData> =
    createProtectedSubmitHandler((data) => {
      // Ensure languages have correct order based on array position
      if (data.gameplay?.languages) {
        data.gameplay.languages = data.gameplay.languages.map(
          (lang, index) => ({
            ...lang,
            order: index,
          }),
        );
      }
      onSubmit(data);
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

  // Sort skills alphabetically by name
  const sortedSkillFields = React.useMemo(() => {
    return [...skillFields].sort((a, b) => {
      const nameA = (a as any).name || "";
      const nameB = (b as any).name || "";
      return nameA.localeCompare(nameB);
    });
  }, [skillFields]);

  // Create ability options for the select dropdown
  const abilityOptions = React.useMemo(() => {
    // For existing systems, use the actual system abilities (with real ObjectIds)
    if (
      system.gameplay?.abilities &&
      Array.isArray(system.gameplay.abilities) &&
      system.gameplay.abilities.length > 0
    ) {
      return system.gameplay.abilities.map((ability: any) => ({
        value: ability.id,
        label: ability.name,
      }));
    }

    // For new systems or when system.gameplay.abilities is empty, use form fields
    if (fields && Array.isArray(fields) && fields.length > 0) {
      return fields.map((ability: any, index: number) => ({
        value: ability.id || `temp-${index}`,
        label: ability.name || `Ability ${index + 1}`,
      }));
    }

    return [];
  }, [system.gameplay?.abilities, fields]);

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
            <Label description="What this system calls races, e.g. Species, Ancestry.">
              Naming
            </Label>
            <FormRow columns={2}>
              <Input
                type="text"
                label="Singular"
                placeholder="Race"
                maxLength={30}
                {...register("labels.race.singular")}
              />
              <Input
                type="text"
                label="Plural"
                placeholder="Races"
                maxLength={30}
                {...register("labels.race.plural")}
              />
            </FormRow>
          </FormGroup>

          {/* Abilities Section */}
          <AbilityScoresSection
            fields={fields}
            register={register}
            remove={remove}
            append={append}
            move={move}
            setValue={setValue as any}
          />

          {/* Skills Section */}
          <div className="skills-section">
            <Label>Skills</Label>
            <Card>
              <FormDetails>
                {sortedSkillFields.map((field) => {
                  // Find the original index in skillFields for form registration
                  const originalIndex = skillFields.findIndex(
                    (f) => f.id === field.id,
                  );
                  return (
                    <FormRow key={field.id} columns={4}>
                      <Input
                        type="text"
                        placeholder="Skill name"
                        label="Skill Name"
                        {...register(
                          `gameplay.skills.${originalIndex}.name` as const,
                          {
                            required: "Skill name is required",
                          },
                        )}
                      />
                      <Input
                        type="text"
                        placeholder="Skill description"
                        label="Description"
                        {...register(
                          `gameplay.skills.${originalIndex}.description` as const,
                        )}
                      />
                      <Select
                        label="Related Ability"
                        placeholder="Select ability..."
                        options={abilityOptions}
                        {...register(
                          `gameplay.skills.${originalIndex}.relatedAbility` as const,
                        )}
                      />
                      <div style={{ display: "flex", alignItems: "end" }}>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => removeSkill(originalIndex)}
                        >
                          <TrashIcon className="w-4 h-4" />
                          Remove
                        </Button>
                      </div>
                    </FormRow>
                  );
                })}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    appendSkill({
                      id: `temp-${Date.now()}`,
                      name: "",
                      description: "",
                      relatedAbility: "",
                    })
                  }
                >
                  Add Skill
                </Button>
              </FormDetails>
            </Card>
          </div>

          {/* Languages Section */}
          <LanguagesFieldArray
            fields={languageFields}
            register={register}
            remove={removeLanguage}
            append={appendLanguage}
            move={moveLanguage}
            control={control}
          />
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
                  size="lg"
                  type="submit"
                >
                  {submitButtonText}
                  <IconD20 className="w-5 h-5" />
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
