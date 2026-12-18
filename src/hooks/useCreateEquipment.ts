import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { EquipmentInput } from "@mod20/types";
import { createEquipment } from "../services/apiEquipment";
import { equipmentListQueryKey, equipmentQueryKey } from "../loaders/equipmentLoader";

/**
 * Creates an item and opens its editor
 */
export const useCreateEquipment = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (item: EquipmentInput) => createEquipment(systemSlug, item),
    onSuccess: (created) => {
      queryClient.setQueryData(equipmentQueryKey(systemSlug, created.slug), created);
      queryClient.invalidateQueries({ queryKey: equipmentListQueryKey(systemSlug) });

      toast.success(`"${created.name}" created`);
      navigate(`/admin/systems/${systemSlug}/equipment/${created.slug}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create the item");
    },
  });
};
