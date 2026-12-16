import React from "react";
import { useNavigate, useParams } from "react-router-dom";

import Loading from "../../components/Loading/Loading";
import { TrackForm } from "../../components/TrackForm";
import { useSystemList } from "../../hooks/useSystemList";
import {
  useDeleteTrack,
  useTrack,
  useUpdateTrack,
} from "../../hooks/useTracks";

/**
 * Admin editor for one track
 * Route: /admin/systems/:systemSlug/tracks/:trackSlug
 */
const AdminTrack: React.FC = () => {
  const { systemSlug = "", trackSlug = "" } = useParams<{
    systemSlug: string;
    trackSlug: string;
  }>();
  const navigate = useNavigate();
  const track = useTrack(systemSlug, trackSlug);
  // Thresholds apply conditions from the system's list
  const conditions = useSystemList(systemSlug, "conditions");
  const {
    mutate: updateTrack,
    isPending: isSaving,
    error: saveError,
  } = useUpdateTrack(systemSlug, trackSlug);
  const { mutate: deleteTrack, isPending: isDeleting } =
    useDeleteTrack(systemSlug);

  if (track.isPending || conditions.isPending) {
    return <Loading className="content-wrap" />;
  }
  if (track.isError || conditions.isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">
          Error: {(track.error ?? conditions.error)?.message}
        </div>
      </div>
    );
  }

  const handleDelete = () =>
    deleteTrack(track.data, {
      onSuccess: () => navigate(`/admin/systems/${systemSlug}/tracks`),
    });

  return (
    <TrackForm
      systemSlug={systemSlug}
      track={track.data}
      conditions={conditions.data}
      isSaving={isSaving}
      saveError={saveError?.message}
      onSubmit={updateTrack}
      onDelete={handleDelete}
      isDeleting={isDeleting}
    />
  );
};

export default AdminTrack;
