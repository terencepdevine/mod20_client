import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { BackgroundInput } from "@mod20/types";
import { createBackground } from "../services/apiBackground";
import { backgroundQueryKey, backgroundsQueryKey } from "../loaders/backgroundLoader";

/**
 * Creates a background and opens its editor (where its features can be added)
 */
export const useCreateBackground = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (background: BackgroundInput) => createBackground(systemSlug, background),
    onSuccess: (created) => {
      queryClient.setQueryData(backgroundQueryKey(systemSlug, created.slug), created);
      queryClient.invalidateQueries({ queryKey: backgroundsQueryKey(systemSlug) });

      toast.success(`"${created.name}" created`);
      navigate(`/admin/systems/${systemSlug}/backgrounds/${created.slug}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create the background");
    },
  });
};
