import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { BackgroundInput } from "@mod20/types";
import { queryClient } from "../query/queryClient";
import { updateBackground } from "../services/apiBackground";
import { backgroundQueryKey, backgroundsQueryKey } from "../loaders/backgroundLoader";

type BackgroundImageFields = Pick<BackgroundInput, "images" | "backgroundImageId">;

/**
 * Saves a background. Images picked in the media library are kept locally until
 * the form saves (localImageChanges). A rename changes the slug, so the
 * editor moves to the new URL.
 */
export const useBackgroundMutation = (systemSlug: string, backgroundSlug: string) => {
  const navigate = useNavigate();
  // Set while a save is in flight, so the form doesn't reset to stale data
  const [optimisticData, setOptimisticData] = useState<{ name?: string } | null>(null);
  const [localImageChanges, setLocalImageChanges] = useState<BackgroundImageFields>({});

  const { mutate, isPending: isUpdating } = useMutation({
    mutationFn: (background: BackgroundInput) => updateBackground(systemSlug, backgroundSlug, background),
    onMutate: (variables) => setOptimisticData({ name: variables.name }),
    onSuccess: (saved) => {
      toast(`"${saved.name}" updated successfully`);
      queryClient.setQueryData(backgroundQueryKey(systemSlug, saved.slug), saved);
      if (saved.slug !== backgroundSlug) {
        navigate(`/admin/systems/${systemSlug}/backgrounds/${saved.slug}`, { replace: true });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSettled: () => {
      // This background (under any slug) and the list
      queryClient.invalidateQueries({ queryKey: ["background", systemSlug] });
      queryClient.invalidateQueries({ queryKey: backgroundsQueryKey(systemSlug) });
      setLocalImageChanges({});
      setOptimisticData(null);
    },
  });

  // Media library picks, kept until the form saves
  const updateBackgroundField = async (fieldKey: string, value: unknown) => {
    setLocalImageChanges((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return { mutate, isUpdating, optimisticData, localImageChanges, updateBackgroundField };
};
