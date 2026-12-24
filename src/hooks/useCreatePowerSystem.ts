import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { PowerSystemInput } from "@mod20/types";
import { createPowerSystem } from "../services/apiPowerSystem";
import { powerSystemQueryKey, powerSystemsQueryKey } from "../loaders/powerSystemLoader";

/**
 * Creates a power system and opens its editor
 */
export const useCreatePowerSystem = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (powerSystem: PowerSystemInput) => createPowerSystem(systemSlug, powerSystem),
    onSuccess: (created) => {
      queryClient.setQueryData(powerSystemQueryKey(systemSlug, created.slug), created);
      queryClient.invalidateQueries({ queryKey: powerSystemsQueryKey(systemSlug) });
      queryClient.invalidateQueries({ queryKey: ["systemNavigation", systemSlug] });

      toast.success(`"${created.name}" created`);
      navigate(`/admin/systems/${systemSlug}/power-systems/${created.slug}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create the power system");
    },
  });
};
