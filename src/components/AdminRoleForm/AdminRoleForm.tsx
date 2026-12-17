import React from "react";
import { Controller, useForm, useWatch, SubmitHandler } from "react-hook-form";

import {
  RoleFormData,
  AdminRoleFormProps,
  createRoleFormData,
} from "../../types/adminTypes";
import { HIT_DIE_OPTIONS } from "../../utils/roleUtils";
import { PrimaryAbilitiesField } from "../PrimaryAbilitiesField";
import { CheckboxGroup } from "../CheckboxGroup";
import { ProficiencyGrantsField } from "../ProficiencyGrantsField";
import { useProficiencySources } from "../../hooks/useProficiencySources";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";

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
import { MediaLibraryImageField } from "../MediaLibrary";
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import FormDetails from "../FormDetails/FormDetails";
import { DownloadableFiles } from "../DownloadableFiles/DownloadableFiles";
import { FeaturesSection } from "../FeaturesSection";
import { ClassTableEditor } from "../ClassTableEditor";
import { validateRoleColumns } from "../../utils/roleColumns";
import { getRoleLabel } from "../../utils/systemLabels";
import "./AdminRoleForm.scss";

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
    getValues,
  } = useForm<RoleFormData>({ defaultValues: createRoleFormData(role) });

  // What proficiency grants can offer: the system's skills, lists and tool groups
  const proficiencySources = useProficiencySources(system.slug, system.gameplay.skills);
  const { multiclassing } = system.gameplay;
  const sameAsPrimary = useWatch({ control, name: "multiclass.sameAsPrimary" });
  const abilityOptions = (system.gameplay.abilities ?? []).map((ability) => ({
    value: ability.id,
    label: ability.name,
  }));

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
  const roleLabel = getRoleLabel(system);
  const roleLower = getRoleLabel(system, { lowercase: true });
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
          <Input
            type="text"
            placeholder={`Enter ${roleLower} name...`}
            label={`${roleLabel} Name`}
            variant="lg"
            {...register("name", { required: `${roleLabel} name is required` })}
          />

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
              placeholder="Select hit die"
              label="Hit Die"
              options={HIT_DIE_OPTIONS}
              {...register("hitDie", { required: "Hit die is required" })}
            />
          </FormRow>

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
            rules={{ validate: (columns) => validateRoleColumns(columns, system.gameplay.maxLevel) }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <ClassTableEditor
                  value={field.value}
                  onChange={field.onChange}
                  maxLevel={system.gameplay.maxLevel}
                  proficiencyBonus={system.gameplay.proficiencyBonus}
                  features={role?.features ?? []}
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

          {/* Features Section */}
          {role && systemSlug && sectionSlug && (
            <FeaturesSection
              features={role.features || []}
              systemSlug={systemSlug}
              roleSlug={sectionSlug}
              maxLevel={system.gameplay.maxLevel}
              columns={role.columns}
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
