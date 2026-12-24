import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deletePowerSystem } from "../services/apiPowerSystem";
import { powerSystemQueryKey, powerSystemsQueryKey } from "../loaders/powerSystemLoader";

/**
 * Deletes a power system and returns to the list. The API refuses while
 * anything belongs to it.
 */
export const useDeletePowerSystem = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ powerSystemSlug }: { powerSystemSlug: string }) => deletePowerSystem(systemSlug, powerSystemSlug),
    onSuccess: (_, { powerSystemSlug }) => {
      queryClient.removeQueries({ queryKey: powerSystemQueryKey(systemSlug, powerSystemSlug) });
      queryClient.invalidateQueries({ queryKey: powerSystemsQueryKey(systemSlug) });
      queryClient.invalidateQueries({ queryKey: ["systemNavigation", systemSlug] });

      toast.success("Power system deleted");
      navigate(`/admin/systems/${systemSlug}/power-systems`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete the power system");
    },
  });
};
