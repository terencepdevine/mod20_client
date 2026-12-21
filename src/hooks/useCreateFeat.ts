import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FeatInput } from "@mod20/types";
import { createFeat } from "../services/apiFeat";
import { featQueryKey, featsQueryKey } from "../loaders/featLoader";

/**
 * Creates a feat and opens its editor (where its features can be added)
 */
export const useCreateFeat = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (feat: FeatInput) => createFeat(systemSlug, feat),
    onSuccess: (created) => {
      queryClient.setQueryData(featQueryKey(systemSlug, created.slug), created);
      queryClient.invalidateQueries({ queryKey: featsQueryKey(systemSlug) });

      toast.success(`"${created.name}" created`);
      navigate(`/admin/systems/${systemSlug}/feats/${created.slug}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create the feat");
    },
  });
};
