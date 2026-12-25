import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteRace } from "../services/apiSystem";
import { refreshRaces } from "../query/refreshLists";
import { useRaceLabel } from "./useRaceLabel";

export const useDeleteRace = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const raceLabel = useRaceLabel();

  return useMutation({
    mutationFn: ({ sectionSlug }: { sectionSlug: string }) =>
      deleteRace(systemSlug, sectionSlug),
    onSuccess: () => {
      refreshRaces(queryClient, systemSlug);
      
      toast.success(`${raceLabel()} deleted successfully!`);
      navigate(`/admin/systems/${systemSlug}`);
    },
    onError: (error: Error, { sectionSlug }) => {
      toast.error(error.message || `Failed to delete ${raceLabel({ lowercase: true })} ${sectionSlug}`);
    },
  });
};