import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { XMarkIcon, Bars2Icon } from "@heroicons/react/24/outline";
import Button from "../Button/Button";
import Label from "../Label/Label";
import FormGroup from "../FormGroup";
import Card from "../Card/Card";
import PdfLibraryModal from "../PdfLibraryModal/PdfLibraryModal";
import {
  getPdfsBySystem,
  uploadPdf,
  deletePdf,
} from "../../services/apiPdf";
import { getPdfUrl } from "../../utils/imageUtils";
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

interface SortablePdfItemProps {
  pdf: { id: string; name: string; fileId: string };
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
          href={getPdfUrl(pdf.fileId)}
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
  value: Array<{ id?: string; name: string; fileId: string; orderby: number }>;
  onChange: (pdfs: Array<{ name: string; fileId: string; orderby: number }>) => void;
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

  // Fetch PDFs for this system
  const { data: libraryPdfs = [], isLoading } = useQuery({
    queryKey: ["pdfs", systemId],
    queryFn: () => getPdfsBySystem(systemId),
    enabled: !!systemId,
  });

  // Upload PDF mutation
  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadPdf(file, systemId, file.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pdfs", systemId] });
      toast.success("PDF uploaded successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to upload PDF");
    },
  });

  // Delete PDF mutation
  const deleteMutation = useMutation({
    mutationFn: deletePdf,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pdfs", systemId] });
      toast.success("PDF deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete PDF");
    },
  });

  const handleSelect = (pdfId: string) => {
    const pdf = libraryPdfs.find((p) => p.id === pdfId);
    if (!pdf) return;

    const newPdf = {
      id: pdf.id,
      name: pdf.alt || pdf.originalName,
      fileId: pdf.filename,
      orderby: selectedPdfs.length,
    };

    const updated = [...selectedPdfs, newPdf];
    setSelectedPdfs(updated);
    onChange(updated);
  };

  const handleDeselect = (pdfId: string) => {
    const updated = selectedPdfs
      .filter((p) => (p.id || p.fileId) !== pdfId)
      .map((p, index) => ({ ...p, orderby: index }));
    setSelectedPdfs(updated);
    onChange(updated);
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
      const oldIndex = selectedPdfs.findIndex((pdf) => (pdf.id || pdf.fileId) === active.id);
      const newIndex = selectedPdfs.findIndex((pdf) => (pdf.id || pdf.fileId) === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(selectedPdfs, oldIndex, newIndex).map(
          (pdf, index) => ({ ...pdf, orderby: index })
        );
        setSelectedPdfs(reordered);
        onChange(reordered);
      }
    }
  };

  // Map selected PDFs to their library IDs, matching by either id or fileId
  const selectedPdfIds = selectedPdfs
    .map((p) => {
      // If PDF has an id, use it directly
      if (p.id) return p.id;
      // Otherwise, find the library PDF by matching fileId to filename
      return libraryPdfs.find((lib) => lib.filename === p.fileId)?.id;
    })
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
                items={selectedPdfs.map((p) => p.id || p.fileId)}
                strategy={verticalListSortingStrategy}
              >
                {selectedPdfs.map((pdf) => (
                  <SortablePdfItem
                    key={pdf.id || pdf.fileId}
                    pdf={{ ...pdf, id: pdf.id || pdf.fileId }}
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
            variant="outline"
            type="button"
            width="full"
          >
            Add from Library
          </Button>
        </Card>
      </FormGroup>

      {isModalOpen && (
        <PdfLibraryModal
          isOpen={isModalOpen}
          title={`Select ${label}`}
          systemId={systemId}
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
