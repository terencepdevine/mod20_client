import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { PowerSystemInput } from "@mod20/types";
import { queryClient } from "../query/queryClient";
import { updatePowerSystem } from "../services/apiPowerSystem";
import { powerSystemQueryKey, powerSystemsQueryKey } from "../loaders/powerSystemLoader";

/**
 * Saves a power system. A rename changes the slug, so the editor moves to
 * the new URL; the navigation shows the new name.
 */
export const usePowerSystemMutation = (systemSlug: string, powerSystemSlug: string) => {
  const navigate = useNavigate();
  // Set while a save is in flight, so the form doesn't reset to stale data
  const [optimisticData, setOptimisticData] = useState<{ name?: string } | null>(null);

  const { mutate, isPending: isUpdating } = useMutation({
    mutationFn: (powerSystem: PowerSystemInput) => updatePowerSystem(systemSlug, powerSystemSlug, powerSystem),
    onMutate: (variables) => setOptimisticData({ name: variables.name }),
    onSuccess: (saved) => {
      toast(`"${saved.name}" updated successfully`);
      queryClient.setQueryData(powerSystemQueryKey(systemSlug, saved.slug), saved);
      if (saved.slug !== powerSystemSlug) {
        navigate(`/admin/systems/${systemSlug}/power-systems/${saved.slug}`, { replace: true });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["powerSystem", systemSlug] });
      queryClient.invalidateQueries({ queryKey: powerSystemsQueryKey(systemSlug) });
      queryClient.invalidateQueries({ queryKey: ["systemNavigation", systemSlug] });
      setOptimisticData(null);
    },
  });

  return { mutate, isUpdating, optimisticData };
};
