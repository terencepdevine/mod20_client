import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { TrackInput, TrackType } from "@mod20/types";
import {
  createTrack,
  deleteTrack,
  getTrack,
  getTracks,
  updateTrack,
} from "../services/apiTrack";

// One track's key starts with its system's list key, so invalidating the
// list refreshes every cached track of the system too
export const tracksQueryKey = (systemSlug: string) => ["tracks", systemSlug];
export const trackQueryKey = (systemSlug: string, trackSlug: string) => [
  ...tracksQueryKey(systemSlug),
  trackSlug,
];

const trackEditorPath = (systemSlug: string, trackSlug: string) =>
  `/admin/systems/${systemSlug}/tracks/${trackSlug}`;

/**
 * A system's tracks (Stress, Sanity, ...), in order
 */
export function useTracks(systemSlug: string) {
  return useQuery({
    queryKey: tracksQueryKey(systemSlug),
    queryFn: () => getTracks(systemSlug),
  });
}

/**
 * One track, with its thresholds' conditions (name, slug)
 */
export function useTrack(systemSlug: string, trackSlug: string) {
  return useQuery({
    queryKey: trackQueryKey(systemSlug, trackSlug),
    queryFn: () => getTrack(systemSlug, trackSlug),
  });
}

/**
 * Creates a track and opens its editor. API errors stay on the mutation
 * (`error`) for the form to show.
 */
export function useCreateTrack(systemSlug: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (track: TrackInput) => createTrack(systemSlug, track),
    onSuccess: async (created) => {
      queryClient.setQueryData(trackQueryKey(systemSlug, created.slug), created);
      await queryClient.invalidateQueries({
        queryKey: tracksQueryKey(systemSlug),
        exact: true,
      });
      toast.success(`Track "${created.name}" created`);
      navigate(trackEditorPath(systemSlug, created.slug));
    },
  });
}

/**
 * Saves a track. A rename changes the slug, so the editor moves to the new
 * URL. API errors stay on the mutation (`error`) for the form to show.
 */
export function useUpdateTrack(systemSlug: string, trackSlug: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (track: Partial<TrackInput>) =>
      updateTrack(systemSlug, trackSlug, track),
    onSuccess: async (saved) => {
      queryClient.setQueryData(trackQueryKey(systemSlug, saved.slug), saved);
      if (saved.slug !== trackSlug) {
        queryClient.removeQueries({
          queryKey: trackQueryKey(systemSlug, trackSlug),
        });
        navigate(trackEditorPath(systemSlug, saved.slug), { replace: true });
      }
      await queryClient.invalidateQueries({
        queryKey: tracksQueryKey(systemSlug),
        exact: true,
      });
      toast.success(`Track "${saved.name}" saved`);
    },
  });
}

/**
 * Deletes a track by slug
 */
export function useDeleteTrack(systemSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (track: Pick<TrackType, "name" | "slug">) =>
      deleteTrack(systemSlug, track.slug),
    onSuccess: async (_, track) => {
      queryClient.removeQueries({
        queryKey: trackQueryKey(systemSlug, track.slug),
      });
      await queryClient.invalidateQueries({
        queryKey: tracksQueryKey(systemSlug),
        exact: true,
      });
      toast.success(`Track "${track.name}" deleted`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

/**
 * Saves a new track order: the list shows it at once, and each track whose
 * position changed is updated
 */
export function useReorderTracks(systemSlug: string) {
  const queryClient = useQueryClient();
  const queryKey = tracksQueryKey(systemSlug);

  return useMutation({
    mutationFn: (ordered: TrackType[]) =>
      Promise.all(
        ordered.map((track, order) =>
          track.order === order
            ? Promise.resolve(track)
            : updateTrack(systemSlug, track.slug, { order }),
        ),
      ),
    onMutate: async (ordered) => {
      await queryClient.cancelQueries({ queryKey, exact: true });
      const previous = queryClient.getQueryData<TrackType[]>(queryKey);
      queryClient.setQueryData(queryKey, ordered);
      return { previous };
    },
    onError: (error: Error, _, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(error.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
