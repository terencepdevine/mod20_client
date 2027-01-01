import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { XMarkIcon, Bars2Icon } from "@heroicons/react/24/outline";
import { Button } from "@mds/ui";
import Label from "../Label/Label";
import FormGroup from "../FormGroup";
import Card from "../Card/Card";
import PdfLibraryModal from "../PdfLibraryModal/PdfLibraryModal";
import { deleteMediaFile, getMediaFiles, uploadMediaFile } from "../../services/apiMedia";
import { DownloadableFileType } from "@mod20/types";
import { getSheetUrl } from "../../utils/mediaImages";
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
import "./DownloadableFiles.scss";

// A sheet as the form holds it: id is the library PDF's, when picked from it
type SheetValue = DownloadableFileType & { id?: string };

// What identifies a sheet in the list
const sheetKey = (sheet: SheetValue): string => sheet.id || sheet.mediaId || sheet.fileId || sheet.name;

// A sheet as it's saved: its media library PDF, without the old file name
// once it has one
const savedSheet = ({ fileId, ...sheet }: SheetValue): DownloadableFileType =>
  sheet.mediaId ? sheet : { ...sheet, fileId };

interface SortablePdfItemProps {
  pdf: SheetValue & { id: string };
  onRemove: (pdfId: string) => void;
}

const SortablePdfItem: React.FC<SortablePdfItemProps> = ({
  pdf,
  onRemove,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: pdf.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? 'none' : transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`downloadable-files__item ${isDragging ? "downloadable-files__item--dragging" : ""}`}
    >
      <div className="downloadable-files__item-drag-handle" {...attributes} {...listeners}>
        <Bars2Icon />
      </div>
      <div className="downloadable-files__item-content">
        <div className="downloadable-files__item-name">{pdf.name}</div>
        <a
          href={getSheetUrl(pdf)}
          target="_blank"
          rel="noopener noreferrer"
          className="downloadable-files__item-link"
          onClick={(e) => e.stopPropagation()}
        >
          View File
        </a>
      </div>
      <button
        onClick={() => onRemove(pdf.id)}
        className="downloadable-files__item-remove"
        type="button"
      >
        <XMarkIcon />
      </button>
    </div>
  );
};

interface DownloadableFilesProps {
  label: string;
  description?: string;
  systemId: string;
  value: SheetValue[];
  onChange: (pdfs: DownloadableFileType[]) => void;
}

export const DownloadableFiles: React.FC<DownloadableFilesProps> = ({
  label,
  description,
  systemId,
  value,
  onChange,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPdfs, setSelectedPdfs] = useState(value);
  const queryClient = useQueryClient();

  // Sync with external value changes
  useEffect(() => {
    setSelectedPdfs(value);
  }, [value]);

  const save = (sheets: SheetValue[]) => {
    setSelectedPdfs(sheets);
    onChange(sheets.map(savedSheet));
  };

  // The system's PDFs in the media library
  const libraryKey = ["media", systemId, "pdf"];

  // Fetch PDFs for this system
  const { data: libraryPdfs = [] } = useQuery({
    queryKey: libraryKey,
    queryFn: () => getMediaFiles(systemId, "pdf"),
    enabled: !!systemId,
  });

  // Upload PDF mutation
  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadMediaFile(file, systemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: libraryKey });
      toast.success("PDF uploaded successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to upload PDF");
    },
  });

  // Delete PDF mutation
  const deleteMutation = useMutation({
    mutationFn: deleteMediaFile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: libraryKey });
      toast.success("PDF deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete PDF");
    },
  });

  const handleSelect = (pdfId: string) => {
    const pdf = libraryPdfs.find((p) => p.id === pdfId);
    if (!pdf) return;

    // Named after the PDF's title; file gives "View File" its address before the form is saved
    const newPdf: SheetValue = {
      id: pdf.id,
      name: pdf.title,
      mediaId: pdf.id,
      file: { id: pdf.id, title: pdf.title, url: pdf.url, fileSize: pdf.fileSize },
      orderby: selectedPdfs.length,
    };

    save([...selectedPdfs, newPdf]);
  };

  const handleDeselect = (pdfId: string) => {
    const updated = selectedPdfs
      .filter((p) => sheetKey(p) !== pdfId)
      .map((p, index) => ({ ...p, orderby: index }));
    save(updated);
  };

  const handleRemove = (identifier: string) => {
    // Handle removal by either id (from library) or fileId (from saved data)
    handleDeselect(identifier);
  };

  const handleUpload = async (file: File) => {
    await uploadMutation.mutateAsync(file);
  };

  const handleDelete = async (pdfId: string, filename: string) => {
    if (
      !window.confirm(`Are you sure you want to delete "${filename}"? This cannot be undone.`)
    ) {
      return;
    }

    // Remove from selected if it's there
    if (selectedPdfs.some((p) => p.id === pdfId)) {
      handleDeselect(pdfId);
    }

    await deleteMutation.mutateAsync(pdfId);
  };

  // Drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = selectedPdfs.findIndex((pdf) => sheetKey(pdf) === active.id);
      const newIndex = selectedPdfs.findIndex((pdf) => sheetKey(pdf) === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(selectedPdfs, oldIndex, newIndex).map(
          (pdf, index) => ({ ...pdf, orderby: index })
        );
        save(reordered);
      }
    }
  };

  // The library PDFs the sheets use (a sheet with only an old fileId matches none)
  const selectedPdfIds = selectedPdfs
    .map((p) => p.mediaId ?? p.id)
    .filter(Boolean) as string[];

  return (
    <div className="downloadable-files">
      <FormGroup>
        <Label description={description}>{label}</Label>

        <Card className="downloadable-files__content">
          {selectedPdfs.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={selectedPdfs.map(sheetKey)}
                strategy={verticalListSortingStrategy}
              >
                {selectedPdfs.map((pdf) => (
                  <SortablePdfItem
                    key={sheetKey(pdf)}
                    pdf={{ ...pdf, id: sheetKey(pdf) }}
                    onRemove={handleRemove}
                  />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            <div className="downloadable-files__empty">
              <p>No files added</p>
            </div>
          )}

          <Button
            onClick={() => setIsModalOpen(true)}
            variant="tertiary"
            type="button"
            fullWidth
          >
            Add from Library
          </Button>
        </Card>
      </FormGroup>

      {isModalOpen && (
        <PdfLibraryModal
          isOpen={isModalOpen}
          title={`Select ${label}`}
          libraryPdfs={libraryPdfs}
          selectedPdfIds={selectedPdfIds}
          onClose={() => setIsModalOpen(false)}
          onSelect={handleSelect}
          onDeselect={handleDeselect}
          onUpload={handleUpload}
          onDelete={handleDelete}
          isUploading={uploadMutation.isPending}
        />
      )}
    </div>
  );
};
