import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteRole } from "../services/apiSystem";
import { useRoleLabel } from "./useRoleLabel";

export const useDeleteRole = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const roleLabel = useRoleLabel();

  return useMutation({
    mutationFn: ({ sectionSlug }: { sectionSlug: string }) =>
      deleteRole(systemSlug, sectionSlug),
    onSuccess: () => {
      // Invalidate system query to update sidebar navigation
      queryClient.invalidateQueries({
        queryKey: ["system", systemSlug],
      });
      
      toast.success(`${roleLabel()} deleted successfully!`);
      navigate(`/admin/systems/${systemSlug}`);
    },
    onError: (error: Error, { sectionSlug }) => {
      toast.error(error.message || `Failed to delete ${roleLabel({ lowercase: true })} ${sectionSlug}`);
    },
  });
};