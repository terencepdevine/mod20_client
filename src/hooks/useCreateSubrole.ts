import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { SubroleInput } from "@mod20/types";
import { createSubrole } from "../services/apiSubrole";
import { subroleQueryKey } from "../loaders/subroleLoader";
import { refreshSubroles } from "../query/refreshLists";
import { useSubroleLabel } from "./useSubroleLabel";

/**
 * Creates a subrole of a role and opens its editor
 */
export const useCreateSubrole = (systemSlug: string, roleSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const subroleLabel = useSubroleLabel();

  return useMutation({
    mutationFn: (subrole: SubroleInput) => createSubrole(systemSlug, roleSlug, subrole),
    onSuccess: (created) => {
      queryClient.setQueryData(subroleQueryKey(systemSlug, roleSlug, created.slug), created);
      // The role lists its subroles; the navigation lists them too
      refreshSubroles(queryClient, systemSlug, roleSlug);

      toast.success(`${subroleLabel()} "${created.name}" created`);
      navigate(`/admin/systems/${systemSlug}/roles/${roleSlug}/subroles/${created.slug}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || `Failed to create ${subroleLabel({ lowercase: true })}`);
    },
  });
};
