import { PdfType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_BASE_URL = "http://localhost:3000/api/v1";

// Get all PDFs for a system
export const getPdfsBySystem = async (systemId: string): Promise<PdfType[]> => {
  const response = await fetch(`${API_BASE_URL}/pdfs/system/${systemId}`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch PDFs");
  }

  const data = await response.json();
  return data.data.pdfs;
};

// Upload PDF to library
export const uploadPdf = async (
  file: File,
  systemId: string,
  alt?: string
): Promise<PdfType> => {
  const formData = new FormData();
  formData.append("pdf", file);
  formData.append("system", systemId);
  if (alt) {
    formData.append("alt", alt);
  }

  // Get auth token for FormData upload (don't set Content-Type, browser will set it)
  const token = localStorage.getItem("authToken");
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(`${API_BASE_URL}/pdfs/upload`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to upload PDF");
  }

  const data = await response.json();
  return data.data.pdf;
};

// Delete PDF from library
export const deletePdf = async (pdfId: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/pdfs/${pdfId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to delete PDF");
  }
};

// Update PDF metadata
export const updatePdf = async (
  pdfId: string,
  alt: string
): Promise<PdfType> => {
  const response = await fetch(`${API_BASE_URL}/pdfs/${pdfId}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ alt }),
  });

  if (!response.ok) {
    throw new Error("Failed to update PDF");
  }

  const data = await response.json();
  return data.data.pdf;
};

// Get PDF URL
export const getPdfUrl = (filename: string): string => {
  return `http://localhost:3000/public/pdf/library/${filename}`;
};
