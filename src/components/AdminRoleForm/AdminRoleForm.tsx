import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";

import {
  RoleFormData,
  AdminRoleFormProps,
  createRoleFormData,
} from "../../types/adminTypes";
import { HIT_DICE_OPTIONS, createAbilityOptions } from "../../utils/roleUtils";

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
import { MediaLibraryImageField } from "../MediaLibrary";
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import FormDetails from "../FormDetails/FormDetails";
import { DownloadableFiles } from "../DownloadableFiles/DownloadableFiles";
import { FeaturesSection } from "../FeaturesSection";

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
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
  } = useForm<RoleFormData>({ defaultValues: createRoleFormData(role) });

  // Create ability options for the dropdown from the system's abilities
  const abilityOptions = createAbilityOptions(system?.gameplay?.abilities || []);

  // Watch character sheets value
  const characterSheets = watch("characterSheets") || [];

  React.useEffect(() => {
    if (role && !optimisticData) {
      reset(createRoleFormData(role));
    }
  }, [role, optimisticData, reset]);

  const handleFormSubmit: SubmitHandler<RoleFormData> = (data) => {
    onSubmit(data);
  };

  const handleCharacterSheetsChange = (pdfs: Array<{ name: string; fileId: string; orderby: number }>) => {
    setValue("characterSheets", pdfs, { shouldDirty: true });
  };

  // Computed values
  const showDeleteButton = onDelete && systemSlug && sectionSlug && role;
  const isNewRole = !role;
  const title = role ? `Edit ${role.name}` : "Create New Role";
  const submitButtonText = isUpdating
    ? isNewRole
      ? "Creating..."
      : "Saving..."
    : isNewRole
      ? "Create Role"
      : "Save Role";

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={system?.slug}
        sectionSlug={role?.slug}
        sectionType="roles"
        onDelete={showDeleteButton ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={role?.name}
        entityType="role"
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
          <Input
            type="text"
            placeholder="Enter role name..."
            label="Role Name"
            variant="lg"
            {...register("name", { required: "Role name is required" })}
          />

          <TextEditor
            control={control}
            defaultValue={role?.introduction}
            name="introduction"
            label="Introduction"
            placeholder="Enter role introduction..."
          />
          {/* Role Attributes */}
          <FormRow columns={3}>
            <Select
              placeholder="Select primary ability"
              label="Primary Ability"
              options={abilityOptions}
              {...register("primaryAbility")}
            />
            <Select
              placeholder="Select hit dice"
              label="Hit Dice"
              options={HIT_DICE_OPTIONS}
              {...register("hp_dice", { required: "Hit dice is required" })}
            />
          </FormRow>

          {/* Features Section */}
          {role && systemSlug && sectionSlug && (
            <FeaturesSection
              features={role.features || []}
              systemSlug={systemSlug}
              roleSlug={sectionSlug}
              maxLevel={system.gameplay.maxLevel}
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
            <Label>Role Details</Label>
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
            description="Multiple images that represent this role"
            isMultiple={true}
            maxCount={9}
            fieldKey="images"
          />

          <MediaLibraryImageField
            type="background"
            label="Background"
            description="Single background image for this role"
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
