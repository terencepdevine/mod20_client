import React, { useRef, useState } from "react";
import { PdfType } from "@mod20/types";
import { Button } from "@mds/ui";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";
import { DocumentIcon } from "@heroicons/react/24/outline";
import "./PdfLibraryModal.scss";

interface PdfLibraryModalProps {
  isOpen: boolean;
  title: string;
  libraryPdfs: PdfType[];
  selectedPdfIds: string[];
  onClose: () => void;
  onSelect: (pdfId: string) => void;
  onDeselect: (pdfId: string) => void;
  onUpload: (file: File) => Promise<void>;
  onDelete: (pdfId: string, filename: string) => Promise<void>;
  isUploading?: boolean;
}

const PdfLibraryModal: React.FC<PdfLibraryModalProps> = ({
  isOpen,
  title,
  libraryPdfs,
  selectedPdfIds,
  onClose,
  onSelect,
  onDeselect,
  onUpload,
  onDelete,
  isUploading = false,
}) => {
  const { isAdmin } = useAuth();
  // Hooks before the early return
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pdfTitle, setPdfTitle] = useState<string>("");

  if (!isOpen) return null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (file.type !== "application/pdf") {
      toast.error("Please select a PDF file");
      return;
    }

    // Validate file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      toast.error("PDF file size must be less than 50MB");
      return;
    }

    setSelectedFile(file);
    // Set default title from filename (without extension)
    const defaultTitle = file.name.replace(/\.pdf$/i, "");
    setPdfTitle(defaultTitle);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    if (!pdfTitle.trim()) {
      toast.error("Please provide a title for the PDF");
      return;
    }

    try {
      // Create a new File object with the custom title as the name
      const renamedFile = new File([selectedFile], `${pdfTitle}.pdf`, {
        type: selectedFile.type,
        lastModified: selectedFile.lastModified,
      });

      await onUpload(renamedFile);
      setSelectedFile(null);
      setPdfTitle("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch {
      // Error handling done in parent
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isSelected = (pdfId: string): boolean => {
    return selectedPdfIds.includes(pdfId);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="pdf-modal-overlay" onClick={handleOverlayClick}>
      <div className="pdf-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="pdf-modal-header">
          <h2>{title}</h2>
          <button type="button" className="pdf-modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="pdf-modal-body">
          {/* Upload Section: admins only (the API refuses anyone else) */}
          {isAdmin && (
            <div className="pdf-modal-upload-section">
              <h3>Upload New PDF</h3>
              <div className="pdf-upload-field-content">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="pdf-upload-input"
                  disabled={isUploading}
                />

                {selectedFile && (
                  <>
                    <div className="pdf-preview">
                      <DocumentIcon className="pdf-preview-icon" />
                      <div className="pdf-preview-info">
                        <p className="pdf-preview-name">{selectedFile.name}</p>
                        <p className="pdf-preview-size">
                          {formatFileSize(selectedFile.size)}
                        </p>
                      </div>
                    </div>

                    <div className="pdf-title-input-wrapper">
                      <label htmlFor="pdf-title" className="pdf-title-label">
                        Title
                      </label>
                      <input
                        id="pdf-title"
                        type="text"
                        value={pdfTitle}
                        onChange={(e) => setPdfTitle(e.target.value)}
                        placeholder="e.g., Cleric of the Sun Domain"
                        className="pdf-title-input"
                        disabled={isUploading}
                      />
                    </div>
                  </>
                )}

                <Button
                  type="button"
                  onClick={handleUpload}
                  disabled={!selectedFile || !pdfTitle.trim() || isUploading}
                  className="pdf-upload-btn"
                >
                  {isUploading ? "Uploading..." : "Upload to PDF Library"}
                </Button>
              </div>
            </div>
          )}

          {/* PDF Library Grid */}
          <div className="pdf-modal-library-section">
            <h3>Choose from PDF Library</h3>
            {libraryPdfs.length === 0 ? (
              <div className="pdf-no-pdfs-message">
                <p>No PDFs in library for this system.</p>
                {isAdmin && <p>Upload a PDF first.</p>}
              </div>
            ) : (
              <div className="pdf-library-grid">
                {libraryPdfs.map((pdf) => {
                  const isPdfSelected = isSelected(pdf.id);

                  return (
                    <div
                      key={pdf.id}
                      className={`pdf-library-item ${isPdfSelected ? "selected" : ""}`}
                    >
                      <div className="pdf-library-icon">
                        <DocumentIcon />
                      </div>
                      <div className="pdf-library-info">
                        <p className="pdf-name">
                          {pdf.alt || pdf.originalName}
                        </p>
                        <p className="pdf-size">
                          {formatFileSize(pdf.fileSize)}
                        </p>
                      </div>
                      <div className="pdf-library-buttons">
                        {isPdfSelected ? (
                          <Button
                            type="button"
                            onClick={() => onDeselect(pdf.id)}
                            variant="tertiary"
                          >
                            Remove
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            onClick={() => onSelect(pdf.id)}
                            variant="primary"
                          >
                            Select
                          </Button>
                        )}
                        {isAdmin && (
                          <Button
                            type="button"
                            onClick={() => onDelete(pdf.id, pdf.originalName)}
                            variant="danger"
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="pdf-modal-footer">
          <Button type="button" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PdfLibraryModal;
