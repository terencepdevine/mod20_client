import { useState } from 'react';
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../query/queryClient";
import { toast } from "react-toastify";
import { ImageMediaType } from "@mod20/types";
import { deleteMediaFile, getMediaFiles, uploadMediaFile } from "../services/apiMedia";

import { ImageFieldConfig } from '../components/MediaLibrary/types';

interface UseMediaLibraryProps {
  entityData: any; // Current entity data
  updateEntity: (fieldKey: string, value: any) => Promise<any>; // Function to update entity
  systemId?: string; // System ID for filtering images
}

// Helper function to get nested value from object using dot notation
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, key) => current?.[key], obj);
};

// The system's images in the media library
const libraryKey = (systemId?: string) => ["media", systemId, "image"];

export const useMediaLibrary = ({
  entityData,
  updateEntity,
  systemId
}: UseMediaLibraryProps) => {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    config: ImageFieldConfig | null;
  }>({
    isOpen: false,
    config: null,
  });

  // No more assigned images calculation - use full library to prevent query-based flashing

  // Load media library filtered by system if systemId is provided
  // For new systems (systemId is undefined), return empty array instead of all images
  const { data: mediaLibraryImages = [], isLoading: isLoadingImages, error: imagesError } = useQuery({
    queryKey: libraryKey(systemId),
    queryFn: (): Promise<ImageMediaType[]> => {
      // For new systems without a systemId, return empty array
      if (!systemId) {
        return Promise.resolve([]);
      }
      return getMediaFiles(systemId, "image");
    },
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  // Uploads images to the media library, one request per file: the ones
  // that work are kept, and each one that fails is named with the API's message
  const { mutate: uploadToMediaLibraryMutation, isPending: isUploading } = useMutation({
    mutationFn: async ({ files }: { files: File[] }) => {
      if (!systemId) throw new Error("Save the system before uploading images");
      const results = await Promise.allSettled(files.map((file) => uploadMediaFile(file, systemId)));
      return results.map((result, index) => ({ file: files[index], result }));
    },
    onSuccess: (uploads) => {
      const count = uploads.filter(({ result }) => result.status === "fulfilled").length;
      if (count) toast(`${count} image${count > 1 ? 's' : ''} uploaded successfully!`);
      for (const { file, result } of uploads) {
        if (result.status === "rejected") toast.error(`"${file.name}" wasn't uploaded: ${(result.reason as Error).message}`);
      }
    },
    onError: (err: Error) => {
      toast.error(`Upload failed: ${err.message}`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: libraryKey(systemId) });
    },
  });

  // Permanently deletes an image from the media library. The API refuses
  // while anything uses it, and its message says what does.
  const { mutate: deleteImageMutation } = useMutation({
    mutationFn: deleteMediaFile,
    onMutate: async (imageId: string) => {
      await queryClient.cancelQueries({ queryKey: libraryKey(systemId) });
      const previousImages = queryClient.getQueryData<ImageMediaType[]>(libraryKey(systemId));
      // Optimistically take it out of the library
      queryClient.setQueryData<ImageMediaType[]>(libraryKey(systemId), (old) =>
        Array.isArray(old) ? old.filter((image) => image.id !== imageId) : old,
      );
      return { previousImages };
    },
    onError: (err: Error, _imageId, context) => {
      if (context?.previousImages) {
        queryClient.setQueryData(libraryKey(systemId), context.previousImages);
      }
      toast.error(err.message);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: libraryKey(systemId) });
    },
  });

  // Generic mutation for adding image to entity field
  const { mutate: addImageMutation } = useMutation({
    mutationFn: async ({ imageId, config }: { imageId: string, config: ImageFieldConfig }) => {
      const currentValue = getNestedValue(entityData, config.fieldKey);
      let newValue;
      
      if (config.isMultiple) {
        // For multiple image fields, always use ordered structure
        const currentArray = Array.isArray(currentValue) ? currentValue : [];
        
        // Add to ordered structure
        const nextOrder = currentArray.length > 0 
          ? Math.max(...currentArray.map((item: any) => item.orderby)) + 1 
          : 0;
        newValue = [...currentArray, { imageId, orderby: nextOrder }];
      } else {
        // For single fields, replace value
        newValue = imageId;
      }
      
      return await updateEntity(config.fieldKey, newValue);
    },
    onSuccess: (_data, { config }) => {
      // Close modal for single image fields, keep open for multiple
      if (!config.isMultiple) {
        closeModal();
      }
    },
  });

  // Generic mutation for removing image from entity field
  const { mutate: removeImageMutation } = useMutation({
    mutationFn: async ({ imageId, config }: { imageId: string, config: ImageFieldConfig }) => {
      const currentValue = getNestedValue(entityData, config.fieldKey);
      let newValue;
      
      if (config.isMultiple) {
        // For multiple image fields, always use ordered structure
        const currentArray = Array.isArray(currentValue) ? currentValue : [];
        
        // Remove from ordered structure and reorder
        const filteredArray = currentArray.filter((item: any) => item.imageId !== imageId);
        newValue = filteredArray.map((item: any, index: number) => ({
          imageId: item.imageId,
          orderby: index
        }));
      } else {
        // For single fields, set to null
        newValue = null;
      }
      
      // Removed silently: local state handles the UI
      return await updateEntity(config.fieldKey, newValue);
    },
  });

  // Helper function to get images for a specific field
  const getImagesForField = (config: ImageFieldConfig): ImageMediaType[] => {
    if (!Array.isArray(mediaLibraryImages) || !mediaLibraryImages.length || !entityData) {
      return [];
    }

    const fieldValue = getNestedValue(entityData, config.fieldKey);
    let imageIdentifiers: string[] = [];
    
    if (config.isMultiple && Array.isArray(fieldValue)) {
      // Always expect ordered structure: { imageId: string, orderby: number }[]
      const orderedImages = fieldValue.sort((a, b) => a.orderby - b.orderby);
      imageIdentifiers = orderedImages.map(item => item.imageId);
    } else if (!config.isMultiple && typeof fieldValue === 'string') {
      imageIdentifiers = [fieldValue];
    }
    
    if (!imageIdentifiers.length) {
      return [];
    }
    
    // Return images in the correct order
    const fieldImages = imageIdentifiers.map(imageId => 
      mediaLibraryImages.find(img => img.id === imageId)
    ).filter(Boolean) as ImageMediaType[];
    
    return fieldImages;
  };

  // Generic function to handle adding image to any field
  const handleAddImageToField = (imageId: string, config: ImageFieldConfig) => {
    // Check if we're at the max limit for this field type
    const currentImages = getImagesForField(config);
    if (config.maxCount && currentImages.length >= config.maxCount) {
      // Max limit reached - prevent addition but don't show toast
      return;
    }

    // For single image fields, replace existing image
    if (!config.isMultiple && currentImages.length > 0) {
      const confirmReplace = window.confirm(`Replace the current ${config.label.toLowerCase()}?`);
      if (!confirmReplace) return;
    }

    addImageMutation({ imageId, config });
  };

  // Generic function to handle removing image from any field
  const handleRemoveImageFromField = (imageId: string, config: ImageFieldConfig) => {
    removeImageMutation({ imageId, config });
  };

  const handleImageDelete = (imageId: string, imageName: string) => {
    if (window.confirm(`Are you sure you want to permanently delete "${imageName}" from the media library? This action cannot be undone.`)) {
      deleteImageMutation(imageId);
    }
  };

  const openModal = (config: ImageFieldConfig) => {
    setModalState({
      isOpen: true,
      config,
    });
  };

  const closeModal = () => {
    setModalState({
      isOpen: false,
      config: null,
    });
  };

  return {
    modalState,
    mediaLibraryImages,
    isLoadingImages,
    imagesError,
    isUploading,
    getImagesForField,
    handleAddImageToField,
    handleRemoveImageFromField,
    handleImageDelete,
    uploadToMediaLibraryMutation,
    openModal,
    closeModal,
  };
};