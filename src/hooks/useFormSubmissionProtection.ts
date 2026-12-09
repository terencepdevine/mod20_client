import { useState, useEffect, useRef } from 'react';
import { UseFormReset, FieldValues } from 'react-hook-form';

/**
 * Prevents form field flashing during save operations by blocking form resets
 * during the submission cycle.
 * 
 * @param entityData - The current entity data from server (absent in create mode)
 * @param isUpdating - Whether an update operation is in progress
 * @param optimisticData - Any optimistic update data
 * @param reset - The react-hook-form reset function
 * @param createFormData - Function to create form data from entity data
 *
 * @returns Protected submit handler and form state
 */
export function useFormSubmissionProtection<TEntity, TFormData extends FieldValues>(
  entityData: TEntity | null | undefined,
  isUpdating: boolean,
  optimisticData: any,
  reset: UseFormReset<TFormData>,
  createFormData: (entity: TEntity) => TFormData
) {
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const lastResetDataRef = useRef<string | null>(null);

  // Form initialization - only reset when entity data actually changes (not on every render)
  useEffect(() => {
    if (!entityData || optimisticData || isUpdating || isFormSubmitting) {
      return;
    }

    // Create a stable identifier for the entity data to avoid unnecessary resets
    // Use JSON.stringify to capture all relevant fields including nested objects
    try {
      const entityKey = {
        id: (entityData as any)?.id || (entityData as any)?._id,
        name: (entityData as any)?.name,
        parentRace: (entityData as any)?.parentRace,
        mentalName: (entityData as any)?.mentalName,
        mental: (entityData as any)?.mental,
      };
      const currentDataKey = JSON.stringify(entityKey);

      // Only reset if this is genuinely new/different entity data
      if (lastResetDataRef.current !== currentDataKey) {
        lastResetDataRef.current = currentDataKey;
        reset(createFormData(entityData));
      }
    } catch (error) {
      // Fallback if stringification fails
      console.error('Error creating entity key:', error);
      reset(createFormData(entityData));
    }
  }, [
    entityData,
    optimisticData,
    isUpdating,
    isFormSubmitting,
    reset,
    createFormData,
  ]);

  // Clear form submitting state when update completes
  useEffect(() => {
    if (!isUpdating && isFormSubmitting) {
      // Small delay to ensure the new data has been processed
      const timer = setTimeout(() => {
        setIsFormSubmitting(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isUpdating, isFormSubmitting]);

  // Create protected submit handler
  const createProtectedSubmitHandler = <T>(originalOnSubmit: (data: T) => void) => {
    return (data: T) => {
      setIsFormSubmitting(true);
      originalOnSubmit(data);
    };
  };

  return {
    createProtectedSubmitHandler,
    isFormSubmitting,
  };
}