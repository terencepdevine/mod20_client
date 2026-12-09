import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { queryClient } from "../query/queryClient";
import { updateRole } from "../services/apiSystem";
import { generateSlug } from "../utils/slugUtils";
import { omitKeys } from "../utils/formUtils";
import { RoleInput, RoleType, SystemType } from "@mod20/types";

/**
 * Custom hook for role mutation with optimistic updates and navigation
 */
export const useRoleMutation = (systemSlug: string, sectionSlug: string) => {
  const navigate = useNavigate();
  const [optimisticData, setOptimisticData] = useState<{ name: string } | null>(null);
  const [localImageChanges, setLocalImageChanges] = useState<{
    backgroundImageId?: string | null;
    images?: Array<{ imageId: string; orderby: number }>;
  }>({});

  const { mutate, isPending: isUpdating } = useMutation({
    mutationFn: (roleData: RoleInput) =>
      updateRole(systemSlug, sectionSlug, roleData),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({
        queryKey: ["role", systemSlug, sectionSlug],
      });

      const previousRole = queryClient.getQueryData([
        "role",
        systemSlug,
        sectionSlug,
      ]);
      const systemData = queryClient.getQueryData<SystemType>([
        "system",
        systemSlug,
      ]);

      // RoleInput holds ids; the cached RoleType holds populated objects.
      // Merge scalar fields directly and resolve primaryAbility from the system's
      // abilities. Other reference fields are left for the refetch.
      const { primaryAbility } = variables;
      const optimisticChanges: Partial<RoleType> = omitKeys(variables, [
        "primaryAbility",
        "savingThrows",
        "skills",
      ]);
      if (primaryAbility !== undefined) {
        optimisticChanges.primaryAbility =
          systemData?.gameplay?.abilities?.find(
            (ability) => ability.id === primaryAbility,
          ) ?? null;
      }

      queryClient.setQueryData<RoleType>(
        ["role", systemSlug, sectionSlug],
        (old) => (old ? { ...old, ...optimisticChanges } : old),
      );

      return { previousRole };
    },
    onSuccess: (_data, variables) => {
      toast("Role updated successfully");
      setOptimisticData(variables);

      // Handle slug-based redirect
      if (variables.name) {
        const newSlug = generateSlug(variables.name);
        if (newSlug !== sectionSlug) {
          // Replace history entry to prevent navigation to non-existent old slug
          navigate(`/admin/systems/${systemSlug}/roles/${newSlug}`, { replace: true });
          return;
        }
      }
    },
    onError: (err: Error, _variables, context) => {
      if (context?.previousRole) {
        queryClient.setQueryData(
          ["role", systemSlug, sectionSlug],
          context.previousRole,
        );
      }
      toast.error(err.message);
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["role", systemSlug, sectionSlug],
      });
      // Also invalidate system query to update sidebar with role changes
      queryClient.invalidateQueries({
        queryKey: ["system", systemSlug],
      });
      setTimeout(() => {
        setLocalImageChanges({});
        setOptimisticData(null);
      }, 100);
    },
  });

  // Update function for local-only changes
  const updateRoleField = async (fieldKey: string, value: any) => {
    setLocalImageChanges((prev) => ({
      ...prev,
      [fieldKey]: value,
    }));
    return Promise.resolve({ [fieldKey]: value });
  };

  return {
    mutate,
    isUpdating,
    optimisticData,
    localImageChanges,
    updateRoleField,
  };
};