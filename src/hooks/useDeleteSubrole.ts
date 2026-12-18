import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteSubrole } from "../services/apiSubrole";
import { subroleQueryKey } from "../loaders/subroleLoader";
import { useSubroleLabel } from "./useSubroleLabel";

/**
 * Deletes a subrole (and, in the API, its features) and returns to its role
 */
export const useDeleteSubrole = (systemSlug: string, roleSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const subroleLabel = useSubroleLabel();

  return useMutation({
    mutationFn: ({ subroleSlug }: { subroleSlug: string }) =>
      deleteSubrole(systemSlug, roleSlug, subroleSlug),
    onSuccess: (_, { subroleSlug }) => {
      queryClient.removeQueries({ queryKey: subroleQueryKey(systemSlug, roleSlug, subroleSlug) });
      queryClient.invalidateQueries({ queryKey: ["role", systemSlug, roleSlug] });
      queryClient.invalidateQueries({ queryKey: ["system", systemSlug] });

      toast.success(`${subroleLabel()} deleted`);
      navigate(`/admin/systems/${systemSlug}/roles/${roleSlug}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || `Failed to delete ${subroleLabel({ lowercase: true })}`);
    },
  });
};
