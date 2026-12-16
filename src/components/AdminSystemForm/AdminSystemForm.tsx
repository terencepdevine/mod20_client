import React from "react";
import { useForm, useFieldArray, SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";

import {
  SystemFormData,
  AdminSystemFormProps,
  createSystemFormData,
} from "../../types/adminTypes";
import { useFormSubmissionProtection } from "../../hooks/useFormSubmissionProtection";

// Components
import { LanguagesFieldArray } from "../LanguagesFieldArray";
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

export const AdminSystemForm: React.FC<AdminSystemFormProps> = ({
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  formatLanguagesForForm,
  systemSlug,
  onDelete,
  isDeleting = false,
}) => {
  // Form setup
  const { register, handleSubmit, control, reset } = useForm<SystemFormData>();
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
    (sys) => createSystemFormData(sys, formatLanguagesForForm),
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
