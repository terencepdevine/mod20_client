import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createRace } from "../services/apiSystem";
import { generateSlug } from "../utils/slugUtils";
import { RaceInput } from "@mod20/types";
import { useRaceLabel } from "./useRaceLabel";

export const useCreateRace = (systemSlug: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const raceLabel = useRaceLabel();

  return useMutation({
    mutationFn: (raceData: RaceInput) => createRace(systemSlug, raceData),
    onSuccess: (createdRace) => {
      
      if (createdRace && createdRace.name) {
        const raceSlug = generateSlug(createdRace.name);
        
        // Pre-populate the query cache with the created race data
        queryClient.setQueryData(
          ["race", systemSlug, raceSlug],
          createdRace
        );
        
        // Invalidate system query to update sidebar with new race
        queryClient.invalidateQueries({
          queryKey: ["system", systemSlug],
        });
        
        toast.success(`${raceLabel()} "${createdRace.name}" created successfully!`);
        navigate(`/admin/systems/${systemSlug}/races/${raceSlug}`);
      } else {
        toast.error(`${raceLabel()} created but response format is invalid`);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || `Failed to create ${raceLabel({ lowercase: true })}`);
    },
  });
};