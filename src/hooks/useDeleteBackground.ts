import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteBackground } from "../services/apiBackground";
import { backgroundQueryKey, backgroundsQueryKey } from "../loaders/backgroundLoader";

/**
 * Deletes a background (and, in the API, its features) and returns to the
 * list
 */
export const useDeleteBackground = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ backgroundSlug }: { backgroundSlug: string }) => deleteBackground(systemSlug, backgroundSlug),
    onSuccess: (_, { backgroundSlug }) => {
      queryClient.removeQueries({ queryKey: backgroundQueryKey(systemSlug, backgroundSlug) });
      queryClient.invalidateQueries({ queryKey: backgroundsQueryKey(systemSlug) });

      toast.success("Background deleted");
      navigate(`/admin/systems/${systemSlug}/backgrounds`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete the background");
    },
  });
};
