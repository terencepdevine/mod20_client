import React, { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { EquipmentInput, EquipmentType, SystemType } from "@mod20/types";
import { Button } from "@mds/ui";

import Card from "../Card/Card";
import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import { FormDate } from "../FormDate/FormDate";
import FormDetails from "../FormDetails/FormDetails";
import FormGroup from "../FormGroup/FormGroup";
import FormRow from "../FormRow/FormRow";
import IconD20 from "../IconD20/IconD20";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Loading from "../Loading/Loading";
import { MediaLibraryImageField } from "../MediaLibrary";
import Select from "../Select/Select";
import TextEditor from "../TextEditor/TextEditor";
import { useEquipmentList } from "../../hooks/useEquipmentList";
import { useSystemList } from "../../hooks/useSystemList";
import {
  createEquipmentFormData,
  EquipmentFormData,
  equipmentFormToInput,
} from "../../types/equipmentForm";
import {
  EQUIPMENT_KIND_LABELS,
  EQUIPMENT_KIND_OPTIONS,
  EQUIPMENT_NAME_MAX_LENGTH,
  EQUIPMENT_NAME_MIN_LENGTH,
} from "../../utils/equipmentUtils";
import { getEquipmentLabel } from "../../utils/systemLabels";
import { ArmorSection } from "./ArmorSection";
import { listOptions } from "./AdminEquipmentForm.types";
import { PackSection } from "./PackSection";
import { ToolSection } from "./ToolSection";
import { WeaponSection } from "./WeaponSection";
import "./AdminEquipmentForm.scss";

interface AdminEquipmentFormProps {
  item?: EquipmentType; // None for a new item
  system: SystemType;
  isUpdating: boolean;
  // Set while a save is in flight, so the form doesn't reset to stale data
  optimisticData: { name?: string } | null;
  onSubmit: (input: EquipmentInput) => void;
  onDelete?: () => void;
  isDeleting?: boolean;
}

/**
 * Creates or edits an item of equipment: name, type (fixed once created),
 * description, cost, weight and images, then the type's own section
 * (weapon, armor, tool, gear or pack)
 */
export const AdminEquipmentForm: React.FC<AdminEquipmentFormProps> = ({
  item,
  system,
  isUpdating,
  optimisticData,
  onSubmit,
  onDelete,
  isDeleting = false,
}) => {
  const form = useForm<EquipmentFormData>({
    defaultValues: createEquipmentFormData(item, system.gameplay.displayCurrency),
  });
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;
  const type = useWatch({ control, name: "type" });

  // Reload when the saved item changes (after a save)
  const { displayCurrency } = system.gameplay;
  useEffect(() => {
    if (item && !optimisticData) reset(createEquipmentFormData(item, displayCurrency));
  }, [item, optimisticData, displayCurrency, reset]);

  // The lists the chosen type picks from (fetched only for that type)
  const kindFor = <K extends string>(forType: EquipmentFormData["type"], kind: K) =>
    type === forType ? kind : undefined;
  const weaponCategories = useSystemList(system.slug, kindFor("weapon", "weapon-categories"));
  const weaponProperties = useSystemList(system.slug, kindFor("weapon", "weapon-properties"));
  const masteries = useSystemList(system.slug, kindFor("weapon", "mastery-properties"));
  const damageTypes = useSystemList(system.slug, kindFor("weapon", "damage-types"));
  const armorCategories = useSystemList(system.slug, kindFor("armor", "armor-categories"));
  const toolProficiencies = useSystemList(system.slug, kindFor("tool", "tool-proficiencies"));
  const gearCategories = useSystemList(system.slug, kindFor("gear", "gear-categories"));
  // The system's other items, for ammunition, crafts and pack contents
  const { data: allItems = [], isPending: itemsPending } = useEquipmentList(system.slug);
  const otherItems = allItems.filter((other) => other.id !== item?.id);

  // Sections render once their options are loaded, so selects show the
  // stored values
  const sectionLoading =
    (type === "weapon" &&
      (weaponCategories.isPending ||
        weaponProperties.isPending ||
        masteries.isPending ||
        damageTypes.isPending ||
        itemsPending)) ||
    (type === "armor" && armorCategories.isPending) ||
    (type === "tool" && (toolProficiencies.isPending || itemsPending)) ||
    (type === "gear" && gearCategories.isPending) ||
    (type === "pack" && itemsPending);

  const submit = handleSubmit((data) =>
    onSubmit(
      equipmentFormToInput(data, {
        isNew: !item,
        propertySlug: (id) => weaponProperties.data?.find((property) => property.id === id)?.slug,
      }),
    ),
  );

  const equipmentLabel = getEquipmentLabel(system);
  const equipmentLower = getEquipmentLabel(system, { lowercase: true });
  const isNew = !item;
  const title = item ? `Edit ${item.name}` : `New ${equipmentLabel}`;
  const submitButtonText = isUpdating
    ? isNew
      ? "Creating..."
      : "Saving..."
    : isNew
      ? `Create ${equipmentLabel}`
      : `Save ${equipmentLabel}`;
  const currencyOptions = system.gameplay.currencies.map((currency) => ({
    value: currency.id,
    label: currency.abbreviation,
  }));

  return (
    <div className="content-wrap admin-equipment-form">
      <ContentTitle
        onDelete={item && onDelete ? onDelete : undefined}
        isDeleting={isDeleting}
        entityName={item?.name}
        entityType={equipmentLower}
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
            placeholder="Enter a name..."
            label="Name"
            variant="lg"
            maxLength={EQUIPMENT_NAME_MAX_LENGTH}
            error={!!errors.name}
            {...register("name", {
              validate: (name) =>
                (name.trim().length >= EQUIPMENT_NAME_MIN_LENGTH &&
                  name.trim().length <= EQUIPMENT_NAME_MAX_LENGTH) ||
                `A name has ${EQUIPMENT_NAME_MIN_LENGTH} to ${EQUIPMENT_NAME_MAX_LENGTH} characters`,
            })}
          />
          {errors.name && <span className="admin-equipment-form__error">{errors.name.message}</span>}

          {isNew ? (
            <Select
              id="equipment-type"
              label="Type"
              options={EQUIPMENT_KIND_OPTIONS}
              {...register("type")}
            />
          ) : (
            <FormGroup>
              <Label description="Fixed once created">Type</Label>
              <p className="admin-equipment-form__type text-m">{EQUIPMENT_KIND_LABELS[item.type]}</p>
            </FormGroup>
          )}

          <TextEditor
            control={control}
            defaultValue={item?.description}
            name="description"
            label="Description"
            placeholder="Describe the item..."
          />

          <FormRow columns={3}>
            <Input
              type="number"
              label="Cost"
              description="Empty for none"
              min={0}
              step={1}
              error={!!errors.costAmount}
              {...register("costAmount", {
                validate: (value) =>
                  !value.trim() ||
                  (Number.isInteger(Number(value)) && Number(value) >= 0) ||
                  "A cost is a whole number of 0 or more",
              })}
            />
            <Select id="equipment-currency" label="Currency" options={currencyOptions} {...register("costCurrency")} />
            <Input
              type="number"
              label={`Weight (${system.gameplay.units.weight.abbreviation})`}
              description="Empty for none"
              min={0}
              step="any"
              error={!!errors.weight}
              {...register("weight", {
                validate: (value) => !value.trim() || Number(value) >= 0 || "A weight is 0 or more",
              })}
            />
          </FormRow>
          {[errors.costAmount, errors.weight].filter(Boolean).map((error, index) => (
            <span key={index} className="admin-equipment-form__error">
              {error?.message}
            </span>
          ))}

          {sectionLoading && <Loading />}
          {!sectionLoading && type === "weapon" && (
            <WeaponSection
              form={form}
              items={otherItems}
              categories={weaponCategories.data ?? []}
              properties={weaponProperties.data ?? []}
              masteries={masteries.data ?? []}
              damageTypes={damageTypes.data ?? []}
              distanceUnit={system.gameplay.units.distance.abbreviation}
            />
          )}
          {!sectionLoading && type === "armor" && (
            <ArmorSection form={form} categories={armorCategories.data ?? []} />
          )}
          {!sectionLoading && type === "tool" && (
            <ToolSection
              form={form}
              items={otherItems}
              proficiencies={toolProficiencies.data ?? []}
              abilities={system.gameplay.abilities ?? []}
            />
          )}
          {!sectionLoading && type === "gear" && (
            <div className="admin-equipment-form__section">
              <h3 className="heading-xs">Gear</h3>
              <Select
                id="gear-category"
                label="Category"
                placeholder="Choose a category"
                options={listOptions(gearCategories.data ?? [])}
                {...register("gear.category", { required: "Choose a category" })}
              />
              {errors.gear?.category && (
                <span className="admin-equipment-form__error">{errors.gear.category.message}</span>
              )}
            </div>
          )}
          {!sectionLoading && type === "pack" && <PackSection form={form} items={otherItems} />}
        </div>

        <aside className="content__sidebar">
          <FormGroup>
            <Label>{equipmentLabel} Details</Label>
            <Card>
              <FormDetails>
                {item && (
                  <div className="form-date-wrapper">
                    <FormDate label="Created at" date={item.createdAt} />
                    <FormDate label="Updated at" date={item.updatedAt} />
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
            description={`Images of this ${equipmentLower}`}
            isMultiple={true}
            maxCount={9}
            fieldKey="images"
          />
        </aside>
      </Form>
    </div>
  );
};
