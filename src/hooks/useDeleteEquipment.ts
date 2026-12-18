import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteEquipment } from "../services/apiEquipment";
import { equipmentListQueryKey, equipmentQueryKey } from "../loaders/equipmentLoader";

/**
 * Deletes an item and returns to the list. The API refuses while another
 * item (a pack, a weapon's ammunition, a tool's crafts) uses it.
 */
export const useDeleteEquipment = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ equipmentSlug }: { equipmentSlug: string }) => deleteEquipment(systemSlug, equipmentSlug),
    onSuccess: (_, { equipmentSlug }) => {
      queryClient.removeQueries({ queryKey: equipmentQueryKey(systemSlug, equipmentSlug) });
      queryClient.invalidateQueries({ queryKey: equipmentListQueryKey(systemSlug) });

      toast.success("Item deleted");
      navigate(`/admin/systems/${systemSlug}/equipment`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete the item");
    },
  });
};
