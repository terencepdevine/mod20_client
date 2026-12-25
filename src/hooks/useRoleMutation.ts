import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { queryClient } from "../query/queryClient";
import { updateRole } from "../services/apiSystem";
import { generateSlug } from "../utils/slugUtils";
import { omitKeys } from "../utils/formUtils";
import { useRoleLabel } from "./useRoleLabel";
import { refreshRoles } from "../query/refreshLists";
import { RoleInput, RoleType, SystemType } from "@mod20/types";

/**
 * Custom hook for role mutation with optimistic updates and navigation
 */
export const useRoleMutation = (systemSlug: string, sectionSlug: string) => {
  const navigate = useNavigate();
  const roleLabel = useRoleLabel();
  const [optimisticData, setOptimisticData] = useState<{ name: string } | null>(null);
  const [localImageChanges, setLocalImageChanges] = useState<{
    backgroundImageId?: string | null;
    images?: Array<{ imageId: string; orderby: number }>;
  }>({});

  const { mutate, isPending: isUpdating, error: saveError } = useMutation({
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
      // Merge scalar fields directly and resolve primary abilities and saving
      // throws from the system's abilities. Proficiency grants, multiclass
      // rules, class table columns (new ones get their ids from the API),
      // starting equipment (item ids) and casting (power system ids) are left
      // for the refetch.
      const { primaryAbilities, savingThrows } = variables;
      const optimisticChanges: Partial<RoleType> = omitKeys(variables, [
        "primaryAbilities",
        "savingThrows",
        "proficiencies",
        "columns",
        "multiclass",
        "startingEquipment",
        "casting",
      ]);
      const systemAbilities = systemData?.gameplay?.abilities ?? [];
      const toAbilities = (ids: string[]) =>
        ids.flatMap((id) => systemAbilities.filter((ability) => ability.id === id));
      if (savingThrows !== undefined) {
        optimisticChanges.savingThrows = toAbilities(savingThrows);
      }
      if (primaryAbilities !== undefined) {
        optimisticChanges.primaryAbilities = {
          mode: primaryAbilities.mode,
          abilities: toAbilities(primaryAbilities.abilities),
        };
      }

      queryClient.setQueryData<RoleType>(
        ["role", systemSlug, sectionSlug],
        (old) => (old ? { ...old, ...optimisticChanges } : old),
      );

      return { previousRole };
    },
    onSuccess: (_data, variables) => {
      toast(`${roleLabel()} updated successfully`);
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
    onError: (_error: Error, _variables, context) => {
      if (context?.previousRole) {
        queryClient.setQueryData(
          ["role", systemSlug, sectionSlug],
          context.previousRole,
        );
      }
      // The form shows what was wrong, beside each field
      toast.error("Not saved. The form shows what to fix.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["role", systemSlug, sectionSlug],
      });
      refreshRoles(queryClient, systemSlug);
      setTimeout(() => {
        setLocalImageChanges({});
        setOptimisticData(null);
      }, 100);
    },
  });

  // Update function for local-only changes
  const updateRoleField = async (fieldKey: string, value: unknown) => {
    setLocalImageChanges((prev) => ({
      ...prev,
      [fieldKey]: value,
    }));
    return Promise.resolve({ [fieldKey]: value });
  };

  return {
    mutate,
    isUpdating,
    saveError,
    optimisticData,
    localImageChanges,
    updateRoleField,
  };
};