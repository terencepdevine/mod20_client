import type { DownloadableFileType } from "@mod20/types";
import React from "react";
import { Controller, useForm, SubmitHandler } from "react-hook-form";

import { Button } from "@mds/ui";
import Card from "../Card/Card";
import ContentTitle from "../ContentTitle/ContentTitle";
import { DownloadableFiles } from "../DownloadableFiles/DownloadableFiles";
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
import { CastingField } from "../CastingField";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import { useSystemList } from "../../hooks/useSystemList";
import { validateCasting } from "../../types/castingForm";
import TextEditor from "../TextEditor/TextEditor";
import { useProficiencySources } from "../../hooks/useProficiencySources";
import {
  AdminSubroleFormProps,
  createSubroleFormData,
  SubroleFormData,
} from "../../types/adminTypes";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";
import { getSubroleLabel } from "../../utils/systemLabels";
import "./AdminSubroleForm.scss";

/**
 * Creates or edits a subrole of a role (a 5e subclass): name, introduction,
 * proficiency grants, media, character sheets and, once saved, its features
 * (from the role's subrole level up, with column amounts counting the role's
 * columns)
 */
export const AdminSubroleForm: React.FC<AdminSubroleFormProps> = ({
  subrole,
  role,
  roleCasting,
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
  const { register, handleSubmit, reset, control, watch, setValue } = useForm<SubroleFormData>({
    defaultValues: createSubroleFormData(subrole),
  });

  // What proficiency grants can offer: the system's skills, languages, lists and groups
  const proficiencySources = useProficiencySources(system);

  // Casting: power systems the role doesn't use, from the subrole level
  const { data: powerSystems = [] } = usePowerSystems(system.slug);
  const { data: gearCategories = [] } = useSystemList(system.slug, "gear-categories");
  const powerSystemName = (id: string) => powerSystems.find((powerSystem) => powerSystem.id === id)?.name ?? "Casting";
  const roleCastingNames = roleCasting.map((entry) => entry.powerSystem.name);

  const characterSheets = watch("characterSheets") || [];

  React.useEffect(() => {
    if (subrole && !optimisticData) reset(createSubroleFormData(subrole));
  }, [subrole, optimisticData, reset]);

  const handleFormSubmit: SubmitHandler<SubroleFormData> = (data) => onSubmit(data);

  const handleCharacterSheetsChange = (pdfs: DownloadableFileType[]) => {
    setValue("characterSheets", pdfs, { shouldDirty: true });
  };

  const subroleLabel = getSubroleLabel(system);
  const subroleLower = getSubroleLabel(system, { lowercase: true });
  const isNew = !subrole;
  const title = subrole ? `Edit ${subrole.name}` : `New ${role.name} ${subroleLabel}`;
  const submitButtonText = isUpdating
    ? isNew
      ? "Creating..."
      : "Saving..."
    : isNew
      ? `Create ${subroleLabel}`
      : `Save ${subroleLabel}`;
  const showDeleteButton = onDelete && systemSlug && sectionSlug && subrole;

  return (
    <div className="content-wrap admin-subrole-form">
      <ContentTitle
        onDelete={showDeleteButton ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={subrole?.name}
        entityType={subroleLower}
        onSave={handleSubmit(handleFormSubmit)}
        isSaving={isUpdating}
        saveButtonText={submitButtonText}
        saveButtonTargetId="primary-save-button"
      >
        {title}
      </ContentTitle>
      <Form className="content" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="content__main">
          <Input
            type="text"
            placeholder={`Enter ${subroleLower} name...`}
            label={`${subroleLabel} Name`}
            variant="lg"
            {...register("name", { required: `${subroleLabel} name is required` })}
          />

          <TextEditor
            control={control}
            defaultValue={subrole?.introduction}
            name="introduction"
            label="Introduction"
            placeholder={`Enter ${subroleLower} introduction...`}
          />

          <Controller
            control={control}
            name="proficiencies"
            rules={{ validate: validateProficiencyGrants }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <ProficiencyGrantsField
                  id="subrole"
                  value={field.value}
                  onChange={field.onChange}
                  sources={proficiencySources}
                />
                {error && <span className="admin-subrole-form__error">{error.message}</span>}
              </FormGroup>
            )}
          />

          {/* Power systems the subrole adds, from the level it is chosen */}
          <Controller
            control={control}
            name="casting"
            rules={{
              validate: (casting) =>
                validateCasting(casting, {
                  minLevel: role.subroleLevel,
                  maxLevel: system.gameplay.maxLevel,
                  names: powerSystemName,
                }),
            }}
            render={({ field, fieldState: { error } }) => (
              <FormGroup>
                <CastingField
                  id="subrole-casting"
                  value={field.value}
                  onChange={field.onChange}
                  powerSystems={powerSystems}
                  abilities={system.gameplay.abilities ?? []}
                  columns={role.columns}
                  gearCategories={gearCategories}
                  minLevel={role.subroleLevel}
                  maxLevel={system.gameplay.maxLevel}
                  unavailable={{
                    ids: roleCasting.map((entry) => entry.powerSystem.id),
                    reason: `${role.name} already casts with ${roleCastingNames.join(", ")}, so a ${subroleLower} can only add other power systems.`,
                  }}
                  error={error?.message}
                />
              </FormGroup>
            )}
          />

          {/* Features start at the level the subrole is chosen */}
          {subrole && systemSlug && sectionSlug && (
            <FeaturesSection
              features={subrole.features || []}
              owner={{ systemSlug, roleSlug: sectionSlug, subroleSlug: subrole.slug }}
              minLevel={role.subroleLevel}
              maxLevel={system.gameplay.maxLevel}
              columns={role.columns}
              roleName={role.name}
              abilities={system.gameplay.abilities ?? []}
              proficiencySources={proficiencySources}
              onFeaturesChange={() => onRefetch?.()}
            />
          )}
        </div>

        <aside className="content__sidebar">
          <FormGroup>
            <Label>{subroleLabel} Details</Label>
            <Card>
              <FormDetails>
                <p className="admin-subrole-form__role text-s">
                  {role.name}, chosen at level {role.subroleLevel}
                </p>
                {subrole && (
                  <div className="form-date-wrapper">
                    <FormDate label="Created at" date={subrole.createdAt} />
                    <FormDate label="Updated at" date={subrole.updatedAt} />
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
            label="Featured Images"
            description={`Multiple images that represent this ${subroleLower}`}
            isMultiple={true}
            maxCount={9}
            fieldKey="images"
          />

          <MediaLibraryImageField
            type="background"
            label="Background"
            description={`Single background image for this ${subroleLower}`}
            isMultiple={false}
            maxCount={1}
            fieldKey="backgroundImageId"
          />

          {!isNew && system.id && (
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
