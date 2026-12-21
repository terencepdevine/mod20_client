import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteFeat } from "../services/apiFeat";
import { featQueryKey, featsQueryKey } from "../loaders/featLoader";

/**
 * Deletes a feat (and, in the API, its features) and returns to the list.
 * The API refuses while another feat needs it as a prerequisite.
 */
export const useDeleteFeat = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ featSlug }: { featSlug: string }) => deleteFeat(systemSlug, featSlug),
    onSuccess: (_, { featSlug }) => {
      queryClient.removeQueries({ queryKey: featQueryKey(systemSlug, featSlug) });
      queryClient.invalidateQueries({ queryKey: featsQueryKey(systemSlug) });

      toast.success("Feat deleted");
      navigate(`/admin/systems/${systemSlug}/feats`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete the feat");
    },
  });
};
