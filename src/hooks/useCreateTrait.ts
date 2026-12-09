import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createTrait } from "../services/apiTrait";
import { TraitFormData } from "../types/adminTypes";
import { traitsQueryKey } from "./useTraits";

export function useCreateTrait(systemSlug: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (traitData: TraitFormData) =>
      createTrait(systemSlug, traitData),
    onSuccess: (newTrait) => {
      queryClient.invalidateQueries({ queryKey: traitsQueryKey(systemSlug) });
      navigate(`/admin/systems/${systemSlug}/traits/${newTrait.slug}`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
