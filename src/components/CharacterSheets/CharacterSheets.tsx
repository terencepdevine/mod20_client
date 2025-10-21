import React, { useEffect, useRef, useState } from "react";
import { DownloadableFileType } from "@mod20/types";
import Button from "../Button/Button";
import Label from "../Label/Label";
import {
  ArrowUpTrayIcon,
  Bars2Icon,
  XMarkIcon,
  DocumentIcon,
} from "@heroicons/react/16/solid";
import { getPdfUrl } from "../../utils/imageUtils";
import "./CharacterSheets.scss";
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
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import FormGroup from "../FormGroup";
import Card from "../Card/Card";

const SortableSheetItem: React.FC<{
  sheet: DownloadableFileType & { id?: string };
  index: number;
  handleRemove: (index: number) => void;
  handleNameChange: (index: number, name: string) => void;
  isUpdating: boolean;
}> = ({ sheet, index, handleRemove, handleNameChange, isUpdating }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sheet.id || `sheet-${index}` });

  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (elementRef.current) {
      elementRef.current.style.setProperty(
        "--dnd-transform",
        CSS.Transform.toString(transform) || "none",
      );
      elementRef.current.style.setProperty(
        "--dnd-transition",
        transition || "none",
      );
    }
  }, [transform, transition]);

  const combinedRef = (el: HTMLDivElement | null) => {
    elementRef.current = el;
    setNodeRef(el);
  };

  return (
    <div
      ref={combinedRef}
      className={`character-sheets__item ${isDragging ? "character-sheets__item--dragging" : ""}`}
    >
      <div
        className="character-sheets__item-drag-handle"
        {...attributes}
        {...listeners}
      >
        <Bars2Icon />
      </div>
      <div className="character-sheets__item-icon">
        <DocumentIcon />
      </div>
      <div className="character-sheets__item-content">
        <input
          type="text"
          value={sheet.name}
          onChange={(e) => handleNameChange(index, e.target.value)}
          className="character-sheets__item-name-input"
          placeholder="Sheet name"
          disabled={isUpdating}
        />
        <a
          href={getPdfUrl(sheet.fileId, 'roles')}
          target="_blank"
          rel="noopener noreferrer"
          className="character-sheets__item-link"
        >
          View PDF
        </a>
      </div>
      <button
        onClick={() => handleRemove(index)}
        className="character-sheets__item-remove"
        disabled={isUpdating}
        type="button"
      >
        <XMarkIcon />
      </button>
    </div>
  );
};

interface CharacterSheetsProps {
  sheets: DownloadableFileType[];
  onChange: (sheets: DownloadableFileType[]) => void;
  onUpload: (file: File, name: string) => Promise<void>;
  isUpdating?: boolean;
  label?: string;
  description?: string;
}

export const CharacterSheets: React.FC<CharacterSheetsProps> = ({
  sheets,
  onChange,
  onUpload,
  isUpdating = false,
  label = "Character Sheets",
  description = "Upload PDF character sheets for this role",
}) => {
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [sheetName, setSheetName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const sheetsWithIds = sheets.map((sheet, idx) => ({
        ...sheet,
        id: `sheet-${idx}`,
      }));
      const oldIndex = sheetsWithIds.findIndex(
        (sheet) => sheet.id === active.id,
      );
      const newIndex = sheetsWithIds.findIndex((sheet) => sheet.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const reorderedSheets = arrayMove(sheets, oldIndex, newIndex);
        const updatedSheets = reorderedSheets.map((sheet, idx) => ({
          ...sheet,
          orderby: idx,
        }));
        onChange(updatedSheets);
      }
    }
  };

  const handleRemove = (index: number) => {
    const updatedSheets = sheets
      .filter((_, idx) => idx !== index)
      .map((sheet, idx) => ({ ...sheet, orderby: idx }));
    onChange(updatedSheets);
  };

  const handleNameChange = (index: number, name: string) => {
    const updatedSheets = [...sheets];
    updatedSheets[index] = { ...updatedSheets[index], name };
    onChange(updatedSheets);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setUploadFile(file);
      setSheetName(file.name.replace(".pdf", ""));
    }
  };

  const handleUpload = async () => {
    if (uploadFile && sheetName) {
      await onUpload(uploadFile, sheetName);
      setUploadFile(null);
      setSheetName("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const sheetsWithIds = sheets.map((sheet, idx) => ({
    ...sheet,
    id: `sheet-${idx}`,
  }));

  return (
    <div className="character-sheets">
      <FormGroup>
        {label && (
          <Label htmlFor="character-sheets" description={description}>
            {label}
          </Label>
        )}

        <Card className="character-sheets__content">
          {sheets.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sheetsWithIds.map((sheet) => sheet.id || "")}
                strategy={verticalListSortingStrategy}
              >
                {sheetsWithIds.map((sheet, index) => (
                  <SortableSheetItem
                    key={sheet.id}
                    sheet={sheet}
                    index={index}
                    handleRemove={handleRemove}
                    handleNameChange={handleNameChange}
                    isUpdating={isUpdating}
                  />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            <div className="character-sheets__empty">
              <p>No character sheets added</p>
            </div>
          )}

          <div className="character-sheets__upload">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileSelect}
              className="character-sheets__file-input"
              id="character-sheets"
              disabled={isUpdating}
            />
            {uploadFile && (
              <div className="character-sheets__upload-preview">
                <input
                  type="text"
                  value={sheetName}
                  onChange={(e) => setSheetName(e.target.value)}
                  placeholder="Enter sheet name"
                  className="character-sheets__name-input"
                  disabled={isUpdating}
                />
                <Button
                  onClick={handleUpload}
                  disabled={isUpdating || !sheetName}
                  type="button"
                  variant="primary"
                >
                  Upload
                </Button>
              </div>
            )}
            {!uploadFile && (
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                disabled={isUpdating}
                type="button"
                width="full"
              >
                Add Character Sheet{" "}
                <ArrowUpTrayIcon className="w-4 h-4 fill-primary" />
              </Button>
            )}
          </div>
        </Card>
      </FormGroup>
    </div>
  );
};
