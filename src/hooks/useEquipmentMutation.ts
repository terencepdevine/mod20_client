import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { EquipmentInput } from "@mod20/types";
import { queryClient } from "../query/queryClient";
import { updateEquipment } from "../services/apiEquipment";
import { equipmentListQueryKey, equipmentQueryKey } from "../loaders/equipmentLoader";

type EquipmentImageFields = Pick<EquipmentInput, "images">;

/**
 * Saves an item. Images picked in the media library are kept locally until
 * the form saves (localImageChanges). A rename changes the slug, so the
 * editor moves to the new URL.
 */
export const useEquipmentMutation = (systemSlug: string, equipmentSlug: string) => {
  const navigate = useNavigate();
  // Set while a save is in flight, so the form doesn't reset to stale data
  const [optimisticData, setOptimisticData] = useState<{ name?: string } | null>(null);
  const [localImageChanges, setLocalImageChanges] = useState<EquipmentImageFields>({});

  const { mutate, isPending: isUpdating } = useMutation({
    mutationFn: (item: EquipmentInput) => updateEquipment(systemSlug, equipmentSlug, item),
    onMutate: (variables) => setOptimisticData({ name: variables.name }),
    onSuccess: (saved) => {
      toast(`"${saved.name}" updated successfully`);
      queryClient.setQueryData(equipmentQueryKey(systemSlug, saved.slug), saved);
      if (saved.slug !== equipmentSlug) {
        navigate(`/admin/systems/${systemSlug}/equipment/${saved.slug}`, { replace: true });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSettled: () => {
      // This item and others that show its name (packs, crafts, ammunition)
      queryClient.invalidateQueries({ queryKey: ["equipment-item", systemSlug] });
      queryClient.invalidateQueries({ queryKey: equipmentListQueryKey(systemSlug) });
      setLocalImageChanges({});
      setOptimisticData(null);
    },
  });

  // Media library picks, kept until the form saves
  const updateEquipmentField = async (fieldKey: string, value: unknown) => {
    setLocalImageChanges((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return { mutate, isUpdating, optimisticData, localImageChanges, updateEquipmentField };
};
