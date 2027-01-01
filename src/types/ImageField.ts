import { ImageMediaType } from "@mod20/types";

export interface MediaLibraryModalProps {
  isOpen: boolean;
  title: string; // e.g., "Choose Images for Featured Images"
  label: string; // e.g., "Featured Images" - used for button text
  isMultiple: boolean;
  maxCount?: number;
  mediaLibraryImages: ImageMediaType[];
  currentImages: ImageMediaType[];
  onClose: () => void;
  onAddImage: (imageId: string) => void;
  onRemoveImage: (imageId: string) => void;
  onDeleteImage: (imageId: string, imageName: string) => void;
  onUpload: (files: File[]) => void;
  isLoadingImages?: boolean;
  imagesError?: Error | null;
  isUploading?: boolean;
}