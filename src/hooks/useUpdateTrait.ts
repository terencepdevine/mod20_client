import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { TraitType } from "@mod20/types";
import { updateTrait } from "../services/apiTrait";
import { TraitFormData } from "../types/adminTypes";
import { traitQueryKey, traitsQueryKey } from "./useTraits";

export function useUpdateTrait(systemSlug: string, traitSlug: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const queryKey = traitQueryKey(systemSlug, traitSlug);

  return useMutation({
    mutationFn: (traitData: TraitFormData) =>
      updateTrait(systemSlug, traitSlug, traitData),
    onMutate: async (newTraitData: TraitFormData) => {
      await queryClient.cancelQueries({ queryKey });

      const previousTrait = queryClient.getQueryData<TraitType>(queryKey);
      if (previousTrait) {
        queryClient.setQueryData<TraitType>(queryKey, {
          ...previousTrait,
          ...newTraitData,
        });
      }

      return { previousTrait };
    },
    onSuccess: (updatedTrait) => {
      toast("Trait updated successfully");
      // A rename changes the slug, and with it the trait's URL
      if (updatedTrait.slug !== traitSlug) {
        queryClient.setQueryData(
          traitQueryKey(systemSlug, updatedTrait.slug),
          updatedTrait,
        );
        navigate(`/admin/systems/${systemSlug}/traits/${updatedTrait.slug}`, {
          replace: true,
        });
      }
    },
    onError: (error: Error, _newTrait, context) => {
      if (context?.previousTrait) {
        queryClient.setQueryData(queryKey, context.previousTrait);
      }
      toast.error(error.message);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: traitsQueryKey(systemSlug) });
    },
  });
}
