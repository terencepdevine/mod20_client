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
import { FeatureType } from "@mod20/types";
import { Button } from "@mds/ui";
import Card from "../Card/Card";
import FormDetails from "../FormDetails/FormDetails";
import FormRow from "../FormRow/FormRow";
import Input from "../Input/Input";
import Label from "../Label/Label";
import {
  createFeature,
  deleteFeature,
  reorderFeatures,
  updateFeature,
} from "../../services/apiFeature";
import "./FeaturesSection.scss";

interface FeaturesSectionProps {
  features: FeatureType[];
  systemSlug: string;
  roleSlug: string;
  maxLevel: number; // Highest level a feature can be gained at
  onFeaturesChange: () => void;
}

interface FeatureDraft {
  name: string;
  description: string;
  level: number;
}

const EMPTY_DRAFT: FeatureDraft = { name: "", description: "", level: 1 };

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
  systemSlug,
  roleSlug,
  maxLevel,
  onFeaturesChange,
}) => {
  const [editing, setEditing] = useState<EditorState>(null);
  const [draft, setDraft] = useState<FeatureDraft>(EMPTY_DRAFT);
  const [isSaving, setIsSaving] = useState(false);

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
        systemSlug,
        roleSlug,
        reordered.map((feature, order) => ({ id: feature.id, level, order })),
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
    setDraft(EMPTY_DRAFT);
    setEditing("new");
  };

  const openEdit = (feature: FeatureType) => {
    setDraft({
      name: feature.name,
      description: feature.description || "",
      level: feature.level || 1,
    });
    setEditing(feature.id);
  };

  const handleSave = async () => {
    if (!draft.name.trim()) {
      alert("Name is required");
      return;
    }
    if (
      !Number.isInteger(draft.level) ||
      draft.level < 1 ||
      draft.level > maxLevel
    ) {
      alert(`Level must be a whole number from 1 to ${maxLevel}`);
      return;
    }

    setIsSaving(true);
    try {
      if (editing === "new") {
        await createFeature(systemSlug, roleSlug, draft);
      } else if (editing) {
        await updateFeature(systemSlug, roleSlug, editing, draft);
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
      await deleteFeature(systemSlug, roleSlug, featureId);
      if (editing === featureId) closeEditor();
      onFeaturesChange();
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Failed to delete feature",
      );
    }
  };

  const renderEditor = () => (
    <div className="features-section__create-new">
      <h4 className="features-section__create-title">
        {editing === "new" ? "Add New Feature" : "Edit Feature"}
      </h4>
      <FormRow columns={2}>
        <Input
          type="text"
          label="Feature Name"
          placeholder="e.g., Spellcasting"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          required
        />
        <Input
          type="number"
          label="Level"
          placeholder="1"
          min={1}
          max={maxLevel}
          step={1}
          value={draft.level}
          onChange={(e) =>
            setDraft({ ...draft, level: parseInt(e.target.value, 10) || 1 })
          }
          required
        />
      </FormRow>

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
          {isSaving ? "Saving..." : "Save Feature"}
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
      <Label>Features by Level</Label>
      <Card>
        <FormDetails>
          {sortedFeatures.length === 0 && editing === null && (
            <p className="features-section__empty-state">
              No features yet. Click "Add Feature" to get started.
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
                              <strong>Level {feature.level}:</strong>{" "}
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
              Add Feature
            </Button>
          )}
        </FormDetails>
      </Card>
    </div>
  );
};
