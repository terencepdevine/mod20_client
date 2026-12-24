import { PdfType } from "@mod20/types";
import { deleteItem, getList, saveItem } from "./apiClient";

/** A system's PDF library (admins only) */
export const getPdfsBySystem = (systemId: string): Promise<PdfType[]> => getList(`/pdfs/system/${systemId}`, "Failed to fetch PDFs");

/** Uploads a PDF to a system's library */
export const uploadPdf = (file: File, systemId: string, alt?: string): Promise<PdfType> => {
  const formData = new FormData();
  formData.append("pdf", file);
  formData.append("system", systemId);
  if (alt) formData.append("alt", alt);
  return saveItem("POST", "/pdfs/upload", formData, "Failed to upload PDF");
};

// Refused while a character sheet offers it: the message says which
export const deletePdf = (pdfId: string): Promise<void> => deleteItem(`/pdfs/${pdfId}`, "Failed to delete PDF");

export const updatePdf = (pdfId: string, alt: string): Promise<PdfType> => saveItem("PATCH", `/pdfs/${pdfId}`, { alt }, "Failed to update PDF");
