import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { SystemListSummary } from "@mod20/types";
import { deleteSystem } from "../services/apiSystem";

export const useDeleteSystem = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ systemSlug }: { systemSlug: string }) =>
      deleteSystem(systemSlug),
    onMutate: async ({ systemSlug }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["systems"] });
      await queryClient.cancelQueries({ queryKey: ["system", systemSlug] });
      
      // Snapshot every cached list of systems (one per search)
      const previousSystems = queryClient.getQueriesData<SystemListSummary[]>({ queryKey: ["systems"] });

      // Optimistically remove the system from each of them
      queryClient.setQueriesData<SystemListSummary[]>({ queryKey: ["systems"] }, (oldSystems) =>
        oldSystems?.filter((system) => system.slug !== systemSlug),
      );
      
      // Remove the specific system query from cache
      queryClient.removeQueries({
        queryKey: ["system", systemSlug],
      });
      
      return { previousSystems };
    },
    onSuccess: () => {
      
      // Invalidate systems query to ensure fresh data
      queryClient.invalidateQueries({
        queryKey: ["systems"],
      });
      
      toast.success("System deleted successfully! All related races, roles, and abilities have been removed.");
      navigate("/admin/systems");
    },
    onError: (error, { systemSlug }, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      for (const [queryKey, systems] of context?.previousSystems ?? []) {
        queryClient.setQueryData(queryKey, systems);
      }
      
      toast.error(error.message || `Failed to delete system ${systemSlug}`);
    },
  });
};