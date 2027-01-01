import { ImageMediaType, MediaKind, MediaType, PdfMediaType } from "@mod20/types";
import { deleteItem, getList, saveItem } from "./apiClient";

/** A system's media library (/media, admins only): its images and PDFs */

type MediaOfKind<K extends MediaKind> = K extends "image" ? ImageMediaType : PdfMediaType;

/** A system's files of one kind, newest first */
export const getMediaFiles = <K extends MediaKind>(systemId: string, type: K): Promise<MediaOfKind<K>[]> =>
  getList(`/media?systemId=${encodeURIComponent(systemId)}&type=${type}`, "Failed getting the media library");

/** Uploads one file to a system's library: an image or a PDF, told apart by the API */
export const uploadMediaFile = (file: File, systemId: string): Promise<MediaType> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("system", systemId);
  return saveItem("POST", "/media", formData, `Failed uploading ${file.name}`);
};

/** Deletes one file. Refused while anything uses it: the message says what does. */
export const deleteMediaFile = (id: string): Promise<void> => deleteItem(`/media/${id}`, "Failed deleting the file");
