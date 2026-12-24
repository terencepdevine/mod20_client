import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { PowerInput } from "@mod20/types";
import { queryClient } from "../query/queryClient";
import { updatePower } from "../services/apiPower";
import { powerQueryKey, powersQueryKey } from "../loaders/powerLoader";

type PowerImageFields = Pick<PowerInput, "images">;

/**
 * Saves a power. Images picked in the media library are kept locally until
 * the form saves (localImageChanges). A rename changes the slug, so the
 * editor moves to the new URL.
 */
export const usePowerMutation = (systemSlug: string, powerSlug: string) => {
  const navigate = useNavigate();
  // Set while a save is in flight, so the form doesn't reset to stale data
  const [optimisticData, setOptimisticData] = useState<{ name?: string } | null>(null);
  const [localImageChanges, setLocalImageChanges] = useState<PowerImageFields>({});

  const { mutate, isPending: isUpdating } = useMutation({
    mutationFn: (power: PowerInput) => updatePower(systemSlug, powerSlug, power),
    onMutate: (variables) => setOptimisticData({ name: variables.name }),
    onSuccess: (saved) => {
      toast(`"${saved.name}" updated successfully`);
      queryClient.setQueryData(powerQueryKey(systemSlug, saved.slug), saved);
      if (saved.slug !== powerSlug) {
        navigate(`/admin/systems/${systemSlug}/powers/${saved.slug}`, { replace: true });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSettled: () => {
      // This power (under any slug) and the lists
      queryClient.invalidateQueries({ queryKey: ["power", systemSlug] });
      queryClient.invalidateQueries({ queryKey: powersQueryKey(systemSlug) });
      setLocalImageChanges({});
      setOptimisticData(null);
    },
  });

  // Media library picks, kept until the form saves
  const updatePowerField = async (fieldKey: string, value: unknown) => {
    setLocalImageChanges((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return { mutate, isUpdating, optimisticData, localImageChanges, updatePowerField };
};
