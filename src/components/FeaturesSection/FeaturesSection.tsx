import React, { useEffect, useRef, useState } from "react";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { PencilIcon, TrashIcon } from "@heroicons/react/16/solid";
import {
  AbilityType,
  FeatureInput,
  FeatureType,
  RoleColumn,
} from "@mod20/types";
import { Button } from "@mds/ui";
import Card from "../Card/Card";
import FormDetails from "../FormDetails/FormDetails";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Label from "../Label/Label";
import Checkbox from "../Checkbox/Checkbox";
import Select from "../Select/Select";
import { FeatureUsesField } from "../FeatureUsesField";
import { ProficiencyGrantsField } from "../ProficiencyGrantsField";
import type { ProficiencySources } from "../../hooks/useProficiencySources";
import { FeatureChoicesField } from "../FeatureChoicesField";
import { FeatureWeaponMasteryField } from "../FeatureWeaponMasteryField";
import { useSystemList } from "../../hooks/useSystemList";
import { useSystem } from "../../hooks/useProvider";
import { FeatGrantsField } from "../FeatGrantsField";
import { FeatGrantText } from "../FeatGrantText";
import { validateFeatGrants } from "../../utils/featGrants";
import { PowerGrantsField } from "../PowerGrantsField";
import { PowerGrantText } from "../PowerGrantText";
import {
  PowerGrantFormData,
  powerGrantToFormData,
  powerGrantToInput,
  validatePowerGrants,
} from "../../types/powerGrantForm";
import { getFeatLabel, getLabel } from "../../utils/systemLabels";
import {
  FeatureChoiceFormData,
  featureChoiceToFormData,
  featureChoiceToInput,
  FeatureUsesFormData,
  featureUsesToFormData,
  featureUsesToInput,
  FeatureWeaponMasteryFormData,
  featureWeaponMasteryToFormData,
  featureWeaponMasteryToInput,
  FeatGrantFormData,
  featGrantToFormData,
  featGrantToInput,
  ProficiencyGrantFormData,
  proficiencyGrantToFormData,
  proficiencyGrantToInput,
} from "../../types/adminTypes";
import {
  formatChoiceHeading,
  formatFeatureUses,
  formatWeaponMasteryCount,
  formatWeaponMasteryWeapons,
  validateFeatureChoices,
  validateFeatureUses,
  validateFeatureWeaponMastery,
} from "../../utils/featureUtils";
import { validateProficiencyGrants } from "../../utils/proficiencyUtils";
import {
  createFeature,
  deleteFeature,
  reorderFeatures,
  updateFeature,
  FeatureOwnerPath,
  isLevelledOwner,
} from "../../services/apiFeature";
import "./FeaturesSection.scss";

interface FeaturesSectionProps {
  features: FeatureType[];
  // The role, subrole or feat the features belong to. A feat's features have
  // no level, improve nothing and aren't in a class table.
  owner: FeatureOwnerPath;
  // Levels a feature can be gained at: 1 to the max level for a role, the
  // role's subrole level up for a subrole
  minLevel?: number;
  maxLevel: number;
  columns: RoleColumn[]; // The role's class table columns (column amounts)
  roleName?: string; // Words level amounts as the role's ("half your Cleric level")
  abilities: AbilityType[]; // The system's abilities (ability modifier amounts)
  proficiencySources: ProficiencySources; // What proficiency grants can offer
  onFeaturesChange: () => void;
}

interface FeatureDraft {
  name: string;
  description: string;
  level: number;
  uses: FeatureUsesFormData | null; // null: unlimited
  proficiencies: ProficiencyGrantFormData[];
  improves: string; // Feature id, or "" for none
  showInTable: boolean;
  choices: FeatureChoiceFormData[];
  weaponMastery: FeatureWeaponMasteryFormData | null; // null: none
  featGrants: FeatGrantFormData[];
  powerGrants: PowerGrantFormData[];
}

const EMPTY_DRAFT: FeatureDraft = {
  name: "",
  description: "",
  level: 1,
  uses: null,
  proficiencies: [],
  improves: "",
  showInTable: true,
  choices: [],
  weaponMastery: null,
  featGrants: [],
  powerGrants: [],
};

// levelled: the owner's features have a level, improves and a class table
// place (roles and subroles, not feats)
const draftToInput = (
  draft: FeatureDraft,
  levelled: boolean,
): FeatureInput => ({
  name: draft.name,
  description: draft.description,
  ...(levelled && {
    level: draft.level,
    improves: draft.improves || null,
    showInTable: draft.showInTable,
  }),
  uses: draft.uses ? featureUsesToInput(draft.uses) : null,
  proficiencies: draft.proficiencies.map(proficiencyGrantToInput),
  choices: draft.choices.map(featureChoiceToInput),
  weaponMastery: draft.weaponMastery
    ? featureWeaponMasteryToInput(draft.weaponMastery)
    : null,
  featGrants: draft.featGrants.map(featGrantToInput),
  powerGrants: draft.powerGrants.map(powerGrantToInput),
});

// "new" while adding, a feature id while editing, null when the form is closed
type EditorState = "new" | string | null;

interface SortableFeatureProps {
  featureId: string;
  featureName: string;
  disabled: boolean; // While a feature is being edited
  children: React.ReactNode;
}

// One feature row, draggable by its handle within its level
const SortableFeature: React.FC<SortableFeatureProps> = ({
  featureId,
  featureName,
  disabled,
  children,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: featureId, disabled });

  // dnd-kit positions the dragged row through CSS custom properties
  const elementRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    elementRef.current?.style.setProperty(
      "--dnd-transform",
      CSS.Transform.toString(transform) || "none",
    );
    elementRef.current?.style.setProperty(
      "--dnd-transition",
      transition || "none",
    );
  }, [transform, transition]);

  return (
    <div
      ref={(element) => {
        elementRef.current = element;
        setNodeRef(element);
      }}
      className={`features-section__feature ${isDragging ? "features-section__feature--dragging" : ""}`}
    >
      {!disabled && (
        <button
          type="button"
          className="features-section__drag-handle"
          aria-label={`Reorder ${featureName}`}
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </button>
      )}
      <div className="features-section__feature-body">{children}</div>
    </div>
  );
};

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  features,
  owner,
  minLevel = 1,
  maxLevel,
  columns,
  roleName,
  abilities,
  proficiencySources,
  onFeaturesChange,
}) => {
  const [editing, setEditing] = useState<EditorState>(null);
  const [draft, setDraft] = useState<FeatureDraft>(EMPTY_DRAFT);
  const [isSaving, setIsSaving] = useState(false);
  const levelled = isLevelledOwner(owner);
  const { data: system } = useSystem();
  const featLabels = {
    singular: getFeatLabel(system, { lowercase: true }),
    plural: getFeatLabel(system, { plural: true, lowercase: true }),
  };
  // What Weapon Mastery can cover
  const { data: weaponCategories = [] } = useSystemList(
    owner.systemSlug,
    "weapon-categories",
  );

  // The order after a drag, shown until the saved features come back
  const [draggedOrder, setDraggedOrder] = useState<string[] | null>(null);
  useEffect(() => setDraggedOrder(null), [features]);

  const sortedFeatures = draggedOrder
    ? draggedOrder.flatMap((id) =>
        features.filter((feature) => feature.id === id),
      )
    : [...features].sort(
        (a, b) =>
          (a.level || 0) - (b.level || 0) || (a.order || 0) - (b.order || 0),
      );
  // Features are reordered within their level
  const levels = [
    ...new Set(sortedFeatures.map((feature) => feature.level ?? 1)),
  ];

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const dragged = sortedFeatures.find((feature) => feature.id === active.id);
    const level = dragged?.level ?? 1;
    const inLevel = sortedFeatures.filter(
      (feature) => (feature.level ?? 1) === level,
    );
    const ids = inLevel.map((feature) => feature.id);
    const reordered = arrayMove(
      inLevel,
      ids.indexOf(String(active.id)),
      ids.indexOf(String(over.id)),
    );

    setDraggedOrder(
      sortedFeatures.flatMap((feature) =>
        (feature.level ?? 1) !== level
          ? [feature.id]
          : feature.id === ids[0]
            ? reordered.map((f) => f.id)
            : [],
      ),
    );
    try {
      await reorderFeatures(
        owner,
        reordered.map((feature, order) => ({
          id: feature.id,
          ...(levelled && { level }),
          order,
        })),
      );
      onFeaturesChange();
    } catch (error) {
      setDraggedOrder(null);
      alert(
        error instanceof Error ? error.message : "Failed to reorder features",
      );
    }
  };

  const closeEditor = () => {
    setEditing(null);
    setDraft(EMPTY_DRAFT);
  };

  const openNew = () => {
    setDraft({ ...EMPTY_DRAFT, level: minLevel });
    setEditing("new");
  };

  const openEdit = (feature: FeatureType) => {
    setDraft({
      name: feature.name,
      description: feature.description || "",
      level: feature.level || 1,
      uses: feature.uses ? featureUsesToFormData(feature.uses) : null,
      proficiencies: feature.proficiencies.map(proficiencyGrantToFormData),
      improves: feature.improves ?? "",
      showInTable: feature.showInTable,
      choices: feature.choices.map(featureChoiceToFormData),
      weaponMastery: feature.weaponMastery
        ? featureWeaponMasteryToFormData(feature.weaponMastery)
        : null,
      featGrants: feature.featGrants.map(featGrantToFormData),
      powerGrants: feature.powerGrants.map(powerGrantToFormData),
    });
    setEditing(feature.id);
  };

  const handleSave = async () => {
    if (!draft.name.trim()) {
      alert("Name is required");
      return;
    }
    if (
      levelled &&
      (!Number.isInteger(draft.level) ||
        draft.level < minLevel ||
        draft.level > maxLevel)
    ) {
      alert(`Level must be a whole number from ${minLevel} to ${maxLevel}`);
      return;
    }
    const problem = [
      draft.uses ? validateFeatureUses(draft.uses, columns) : true,
      validateProficiencyGrants(draft.proficiencies),
      validateFeatureChoices(draft.choices, draft.level, maxLevel),
      draft.weaponMastery
        ? validateFeatureWeaponMastery(draft.weaponMastery)
        : true,
      validateFeatGrants(draft.featGrants),
      validatePowerGrants(draft.powerGrants, maxLevel),
    ].find((check) => check !== true);
    if (problem) {
      alert(problem);
      return;
    }

    setIsSaving(true);
    try {
      if (editing === "new") {
        await createFeature(owner, draftToInput(draft, levelled));
      } else if (editing) {
        await updateFeature(owner, editing, draftToInput(draft, levelled));
      }
      closeEditor();
      onFeaturesChange();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to save feature");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (featureId: string, featureName: string) => {
    if (!window.confirm(`Delete feature "${featureName}"?`)) return;

    try {
      await deleteFeature(owner, featureId);
      if (editing === featureId) closeEditor();
      onFeaturesChange();
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Failed to delete feature",
      );
    }
  };

  // A feature improves an earlier one of this role (a lower level)
  const improvableFeatures = (level: number) =>
    sortedFeatures.filter(
      (feature) => feature.id !== editing && (feature.level ?? 1) < level,
    );
  const improvesOptions = [
    { value: "", label: "Nothing" },
    ...improvableFeatures(draft.level).map((feature) => ({
      value: feature.id,
      label: `Level ${feature.level}: ${feature.name}`,
    })),
  ];

  // Changing the level drops an improves link it would break
  const changeLevel = (level: number) =>
    setDraft({
      ...draft,
      level,
      improves: improvableFeatures(level).some(
        (feature) => feature.id === draft.improves,
      )
        ? draft.improves
        : "",
    });

  const renderEditor = () => (
    <div className="features-section__create-new">
      <h4 className="features-section__create-title">
        {editing === "new" ? `Add New ${getLabel(system, "feature")}` : `Edit ${getLabel(system, "feature")}`}
      </h4>
      <FormRow columns={levelled ? 2 : undefined}>
        <Input
          type="text"
          label={`${getLabel(system, "feature")} Name`}
          placeholder="e.g., Spellcasting"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          required
        />
        {levelled && (
          <Input
            type="number"
            label="Level"
            placeholder={String(minLevel)}
            min={minLevel}
            max={maxLevel}
            step={1}
            value={draft.level}
            onChange={(e) =>
              changeLevel(parseInt(e.target.value, 10) || minLevel)
            }
            required
          />
        )}
      </FormRow>

      {levelled && (
        <FormRow columns={2}>
          <Select
            id="feature-improves"
            label="Improves"
            options={improvesOptions}
            value={draft.improves}
            onChange={(e) => setDraft({ ...draft, improves: e.target.value })}
          />
          <Checkbox
            id="feature-show-in-table"
            label="Show in the class table"
            checked={draft.showInTable}
            onChange={(e) =>
              setDraft({ ...draft, showInTable: e.target.checked })
            }
          />
        </FormRow>
      )}

      <FeatureUsesField
        id="feature-uses"
        value={draft.uses}
        onChange={(uses) => setDraft({ ...draft, uses })}
        abilities={abilities}
        columns={columns}
      />

      <ProficiencyGrantsField
        id="feature"
        value={draft.proficiencies}
        onChange={(proficiencies) => setDraft({ ...draft, proficiencies })}
        sources={proficiencySources}
      />

      <FeatureChoicesField
        id="feature"
        value={draft.choices}
        onChange={(choices) => setDraft({ ...draft, choices })}
        featureLevel={draft.level}
        maxLevel={maxLevel}
        abilities={abilities}
        columns={columns}
        proficiencySources={proficiencySources}
        systemSlug={owner.systemSlug}
      />

      <FeatureWeaponMasteryField
        id="feature-weapon-mastery"
        value={draft.weaponMastery}
        onChange={(weaponMastery) => setDraft({ ...draft, weaponMastery })}
        abilities={abilities}
        columns={columns}
        weaponCategories={weaponCategories}
      />

      <FeatGrantsField
        id="feature-feat-grants"
        systemSlug={owner.systemSlug}
        value={draft.featGrants}
        onChange={(featGrants) => setDraft({ ...draft, featGrants })}
        abilities={abilities}
        columns={columns}
        excludeFeatSlug={"featSlug" in owner ? owner.featSlug : undefined}
      />

      <PowerGrantsField
        id="feature-power-grants"
        systemSlug={owner.systemSlug}
        value={draft.powerGrants}
        onChange={(powerGrants) => setDraft({ ...draft, powerGrants })}
        abilities={abilities}
        columns={columns}
        maxLevel={maxLevel}
      />

      <div className="features-section__editor-wrapper">
        <Label>Description (Optional)</Label>
        <textarea
          className="features-section__textarea"
          placeholder="Enter feature description..."
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
      </div>

      <div className="features-section__create-actions">
        <Button type="button" onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : `Save ${getLabel(system, "feature")}`}
        </Button>
        <Button
          type="button"
          variant="tertiary"
          onClick={closeEditor}
          disabled={isSaving}
        >
          Cancel
        </Button>
      </div>
    </div>
  );

  return (
    <div className="features-section">
      <Label>{levelled ? `${getLabel(system, "feature", { plural: true })} by ${getLabel(system, "level")}` : getLabel(system, "feature", { plural: true })}</Label>
      <Card>
        <FormDetails>
          {sortedFeatures.length === 0 && editing === null && (
            <p className="features-section__empty-state">
              No {getLabel(system, "feature", { plural: true, lowercase: true })} yet. Click "Add {getLabel(system, "feature")}" to get started.
            </p>
          )}

          {levels.map((level) => {
            const ids = sortedFeatures
              .filter((feature) => (feature.level ?? 1) === level)
              .map((feature) => feature.id);
            return (
              // One sortable list per level: features move within their level
              <DndContext
                key={level}
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={ids}
                  strategy={verticalListSortingStrategy}
                >
                  {sortedFeatures
                    .filter((feature) => (feature.level ?? 1) === level)
                    .map((feature) =>
                      editing === feature.id ? (
                        <React.Fragment key={feature.id}>
                          {renderEditor()}
                        </React.Fragment>
                      ) : (
                        <SortableFeature
                          key={feature.id}
                          featureId={feature.id}
                          featureName={feature.name}
                          disabled={editing !== null}
                        >
                          <div className="features-section__feature-header">
                            <h4 className="features-section__feature-title">
                              {levelled && (
                                <strong>Level {feature.level}: </strong>
                              )}
                              {feature.name}
                            </h4>
                            <div className="features-section__feature-actions">
                              <button
                                type="button"
                                onClick={() => openEdit(feature)}
                                className="features-section__action-button"
                                disabled={editing !== null}
                              >
                                <PencilIcon className="features-section__action-icon" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(feature.id, feature.name)
                                }
                                className="features-section__action-button"
                              >
                                <TrashIcon className="features-section__action-icon" />
                                Delete
                              </button>
                            </div>
                          </div>
                          {feature.uses && (
                            <p className="features-section__feature-uses text-s">
                              {formatFeatureUses(feature.uses, columns, roleName)}
                            </p>
                          )}
                          {feature.weaponMastery && (
                            <p className="features-section__feature-uses text-s">
                              Weapon Mastery:{" "}
                              {
                                formatWeaponMasteryCount(
                                  feature.weaponMastery,
                                  columns,
                                ).before
                              }{" "}
                              {formatWeaponMasteryWeapons(
                                feature.weaponMastery,
                              )}
                              {
                                formatWeaponMasteryCount(
                                  feature.weaponMastery,
                                  columns,
                                ).after
                              }
                            </p>
                          )}
                          {feature.featGrants.map((grant, index) => (
                            <p
                              key={index}
                              className="features-section__feature-uses text-s"
                            >
                              <FeatGrantText
                                grant={grant}
                                systemSlug={owner.systemSlug}
                                columns={columns}
                                featLabels={featLabels}
                              />
                            </p>
                          ))}
                          {feature.powerGrants.map((grant, index) => (
                            <div
                              key={index}
                              className="features-section__feature-uses text-s"
                            >
                              <PowerGrantText
                                grant={grant}
                                systemSlug={owner.systemSlug}
                                columns={columns}
                              />
                            </div>
                          ))}
                          {feature.choices.map((choice) => (
                            <p
                              key={choice.id}
                              className="features-section__feature-uses text-s"
                            >
                              {formatChoiceHeading(choice, columns)}{" "}
                              {choice.options
                                .map((option) => option.name)
                                .join(", ")}
                            </p>
                          ))}
                          {feature.description && (
                            <div
                              className="features-section__feature-description"
                              dangerouslySetInnerHTML={{
                                __html: feature.description,
                              }}
                            />
                          )}
                        </SortableFeature>
                      ),
                    )}
                </SortableContext>
              </DndContext>
            );
          })}

          {editing === "new" && renderEditor()}

          {editing === null && (
            <Button type="button" variant="tertiary" onClick={openNew}>
              Add {getLabel(system, "feature")}
            </Button>
          )}
        </FormDetails>
      </Card>
    </div>
  );
};
