import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { PowerInput } from "@mod20/types";
import { createPower } from "../services/apiPower";
import { powerQueryKey, powersQueryKey } from "../loaders/powerLoader";

/**
 * Creates a power and opens its editor
 */
export const useCreatePower = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (power: PowerInput) => createPower(systemSlug, power),
    onSuccess: (created) => {
      queryClient.setQueryData(powerQueryKey(systemSlug, created.slug), created);
      queryClient.invalidateQueries({ queryKey: powersQueryKey(systemSlug) });

      toast.success(`"${created.name}" created`);
      navigate(`/admin/systems/${systemSlug}/powers/${created.slug}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create the power");
    },
  });
};
