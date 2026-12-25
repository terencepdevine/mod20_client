import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createRole } from "../services/apiSystem";
import { useRoleLabel } from "./useRoleLabel";
import { generateSlug } from "../utils/slugUtils";
import { refreshRoles } from "../query/refreshLists";
import { RoleInput } from "@mod20/types";

export const useCreateRole = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const roleLabel = useRoleLabel();

  return useMutation({
    mutationFn: (roleData: RoleInput) => createRole(systemSlug, roleData),
    onSuccess: (createdRole) => {
      
      if (createdRole && createdRole.name) {
        const roleSlug = generateSlug(createdRole.name);
        
        // Pre-populate the query cache with the created role data
        queryClient.setQueryData(
          ["role", systemSlug, roleSlug],
          createdRole
        );
        
        refreshRoles(queryClient, systemSlug);
        
        toast.success(`${roleLabel()} "${createdRole.name}" created successfully!`);
        navigate(`/admin/systems/${systemSlug}/roles/${roleSlug}`);
      } else {
        toast.error(`${roleLabel()} created but response format is invalid`);
      }
    },
    // The form shows what was wrong, beside each field
    onError: () => {
      toast.error(`The ${roleLabel({ lowercase: true })} wasn't created. The form shows what to fix.`);
    },
  });
};