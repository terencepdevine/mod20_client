import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deletePower } from "../services/apiPower";
import { powerQueryKey, powersQueryKey } from "../loaders/powerLoader";

/**
 * Deletes a power and returns to the list
 */
export const useDeletePower = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ powerSlug }: { powerSlug: string }) => deletePower(systemSlug, powerSlug),
    onSuccess: (_, { powerSlug }) => {
      queryClient.removeQueries({ queryKey: powerQueryKey(systemSlug, powerSlug) });
      queryClient.invalidateQueries({ queryKey: powersQueryKey(systemSlug) });

      toast.success("Power deleted");
      navigate(`/admin/systems/${systemSlug}/powers`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete the power");
    },
  });
};
