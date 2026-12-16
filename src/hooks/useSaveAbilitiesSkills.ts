import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { AbilityListInput, SkillListInput } from "@mod20/types";
import { saveAbilities, saveSkills } from "../services/apiAbilitiesSkills";

/**
 * Abilities and skills are part of the system response (gameplay.abilities,
 * gameplay.skills), which the system pages and the role and race forms read.
 * Saving refreshes it.
 */
const useSaveList = <TInput>(
  systemSlug: string,
  save: (systemSlug: string, list: TInput) => Promise<unknown>,
  label: string,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (list: TInput) => save(systemSlug, list),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["system", systemSlug] });
      toast.success(`${label} saved`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useSaveAbilities = (systemSlug: string) =>
  useSaveList<AbilityListInput>(systemSlug, saveAbilities, "Abilities");

export const useSaveSkills = (systemSlug: string) =>
  useSaveList<SkillListInput>(systemSlug, saveSkills, "Skills");
