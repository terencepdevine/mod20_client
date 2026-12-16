import React from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Button } from "@mds/ui";

import ContentTitle from "../ContentTitle/ContentTitle";
import Form from "../Form/Form";
import "./SortableListForm.scss";

interface SortableListFormProps {
  systemSlug: string;
  title: string;
  description: React.ReactNode;
  emptyText: string;
  // useFieldArray keys of the rows, in order
  rowKeys: string[];
  onMove: (fromIndex: number, toIndex: number) => void;
  addLabel: string;
  onAdd: () => void;
  isSaving: boolean;
  isDirty: boolean;
  onSubmit: (event?: React.BaseSyntheticEvent) => void;
  // SortableListRow elements
  children: React.ReactNode;
}

/**
 * The frame of an admin page that saves a whole ordered list (system lists,
 * abilities, skills): title with a save button, the draggable rows, and add
 * and save buttons. Row errors use `sortable-list-form__error`.
 */
export const SortableListForm: React.FC<SortableListFormProps> = ({
  systemSlug,
  title,
  description,
  emptyText,
  rowKeys,
  onMove,
  addLabel,
  onAdd,
  isSaving,
  isDirty,
  onSubmit,
  children,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onMove(
      rowKeys.indexOf(String(active.id)),
      rowKeys.indexOf(String(over.id)),
    );
  };

  const saveButtonText = isSaving ? "Saving..." : "Save Changes";

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={systemSlug}
        onSave={onSubmit}
        isSaving={isSaving}
        saveButtonText={saveButtonText}
        saveButtonTargetId="primary-save-button"
      >
        {title}
      </ContentTitle>
      <Form className="sortable-list-form" onSubmit={onSubmit}>
        <p className="sortable-list-form__description">{description}</p>

        {rowKeys.length === 0 && (
          <p className="sortable-list-form__empty">{emptyText}</p>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={rowKeys}
            strategy={verticalListSortingStrategy}
          >
            <div className="sortable-list-form__list">{children}</div>
          </SortableContext>
        </DndContext>

        <div className="sortable-list-form__actions">
          <Button type="button" variant="secondary" onClick={onAdd}>
            {addLabel}
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving || !isDirty}
            id="primary-save-button"
          >
            {saveButtonText}
          </Button>
        </div>
      </Form>
    </div>
  );
};
