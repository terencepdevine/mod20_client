import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { FeatInput } from "@mod20/types";
import { queryClient } from "../query/queryClient";
import { updateFeat } from "../services/apiFeat";
import { featQueryKey, featsQueryKey } from "../loaders/featLoader";

type FeatImageFields = Pick<FeatInput, "images">;

/**
 * Saves a feat. Images picked in the media library are kept locally until
 * the form saves (localImageChanges). A rename changes the slug, so the
 * editor moves to the new URL.
 */
export const useFeatMutation = (systemSlug: string, featSlug: string) => {
  const navigate = useNavigate();
  // Set while a save is in flight, so the form doesn't reset to stale data
  const [optimisticData, setOptimisticData] = useState<{ name?: string } | null>(null);
  const [localImageChanges, setLocalImageChanges] = useState<FeatImageFields>({});

  const { mutate, isPending: isUpdating } = useMutation({
    mutationFn: (feat: FeatInput) => updateFeat(systemSlug, featSlug, feat),
    onMutate: (variables) => setOptimisticData({ name: variables.name }),
    onSuccess: (saved) => {
      toast(`"${saved.name}" updated successfully`);
      queryClient.setQueryData(featQueryKey(systemSlug, saved.slug), saved);
      if (saved.slug !== featSlug) {
        navigate(`/admin/systems/${systemSlug}/feats/${saved.slug}`, { replace: true });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSettled: () => {
      // This feat and others that show its name (prerequisites)
      queryClient.invalidateQueries({ queryKey: ["feat", systemSlug] });
      queryClient.invalidateQueries({ queryKey: featsQueryKey(systemSlug) });
      setLocalImageChanges({});
      setOptimisticData(null);
    },
  });

  // Media library picks, kept until the form saves
  const updateFeatField = async (fieldKey: string, value: unknown) => {
    setLocalImageChanges((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return { mutate, isUpdating, optimisticData, localImageChanges, updateFeatField };
};
