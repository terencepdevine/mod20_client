import React, { useEffect, useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@mds/ui";
import "./SortableListRow.scss";

interface SortableListRowProps {
  // The row's useFieldArray key, also its dnd-kit id
  rowKey: string;
  // Used in the drag handle's accessible name, e.g. "skill"
  singular: string;
  onRemove: () => void;
  children: React.ReactNode;
}

/**
 * One draggable row of an admin list form (system lists, abilities, skills):
 * a drag handle, the row's fields and a Remove button. Use inside a dnd-kit
 * SortableContext whose items are the rows' keys.
 */
export const SortableListRow: React.FC<SortableListRowProps> = ({
  rowKey,
  singular,
  onRemove,
  children,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rowKey });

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

  const ref = (element: HTMLDivElement | null) => {
    elementRef.current = element;
    setNodeRef(element);
  };

  return (
    <div
      ref={ref}
      className={`sortable-list-row ${isDragging ? "sortable-list-row--dragging" : ""}`}
    >
      <button
        type="button"
        className="sortable-list-row__drag-handle"
        aria-label={`Reorder ${singular}`}
        {...attributes}
        {...listeners}
      >
        ⋮⋮
      </button>
      <div className="sortable-list-row__fields">{children}</div>
      <Button type="button" variant="danger" size="s" onClick={onRemove}>
        Remove
      </Button>
    </div>
  );
};
