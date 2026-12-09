import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteTrait } from "../services/apiTrait";
import { traitsQueryKey } from "./useTraits";

export function useDeleteTrait(systemSlug: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (traitSlug: string) => deleteTrait(systemSlug, traitSlug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: traitsQueryKey(systemSlug) });
      // Races drop a deleted trait from their trait lists
      queryClient.invalidateQueries({ queryKey: ["race", systemSlug] });
      navigate(`/admin/systems/${systemSlug}/traits`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete trait");
    },
  });
}
