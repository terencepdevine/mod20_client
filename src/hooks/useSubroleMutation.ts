import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { SubroleInput, SubroleType } from "@mod20/types";
import { queryClient } from "../query/queryClient";
import { updateSubrole } from "../services/apiSubrole";
import { subroleQueryKey } from "../loaders/subroleLoader";
import { omitKeys } from "../utils/formUtils";
import { useSubroleLabel } from "./useSubroleLabel";

type SubroleImageFields = Pick<SubroleInput, "backgroundImageId" | "images">;

/**
 * Saves a subrole. Images picked in the media library are kept locally until
 * the form saves (localImageChanges). A rename changes the slug, so the
 * editor moves to the new URL.
 */
export const useSubroleMutation = (systemSlug: string, roleSlug: string, subroleSlug: string) => {
  const navigate = useNavigate();
  const subroleLabel = useSubroleLabel();
  const queryKey = subroleQueryKey(systemSlug, roleSlug, subroleSlug);
  // The saved name until the refetch lands (the form skips resetting meanwhile)
  const [optimisticData, setOptimisticData] = useState<{ name?: string } | null>(null);
  const [localImageChanges, setLocalImageChanges] = useState<SubroleImageFields>({});

  const { mutate, isPending: isUpdating } = useMutation({
    mutationFn: (subrole: SubroleInput) => updateSubrole(systemSlug, roleSlug, subroleSlug, subrole),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<SubroleType>(queryKey);
      // Scalar fields show at once; grants and casting (ids in the input) come
      // with the refetch
      queryClient.setQueryData<SubroleType>(queryKey, (old) =>
        old ? { ...old, ...omitKeys(variables, ["proficiencies", "casting"]) } : old,
      );
      return { previous };
    },
    onSuccess: (saved, variables) => {
      toast(`${subroleLabel()} updated successfully`);
      setOptimisticData({ name: variables.name });
      if (saved.slug !== subroleSlug) {
        queryClient.setQueryData(subroleQueryKey(systemSlug, roleSlug, saved.slug), saved);
        navigate(`/admin/systems/${systemSlug}/roles/${roleSlug}/subroles/${saved.slug}`, {
          replace: true,
        });
      }
    },
    onError: (error: Error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(error.message);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      // The role lists its subroles; the system's roles feed the sidebar
      queryClient.invalidateQueries({ queryKey: ["role", systemSlug, roleSlug] });
      queryClient.invalidateQueries({ queryKey: ["system", systemSlug] });
      setLocalImageChanges({});
      setOptimisticData(null);
    },
  });

  // Media library picks, kept until the form saves
  const updateSubroleField = async (fieldKey: string, value: unknown) => {
    setLocalImageChanges((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return { mutate, isUpdating, optimisticData, localImageChanges, updateSubroleField };
};
