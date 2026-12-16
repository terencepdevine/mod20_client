import React from "react";
import { useParams } from "react-router-dom";

import Loading from "../../components/Loading/Loading";
import { TrackForm } from "../../components/TrackForm";
import { useSystemList } from "../../hooks/useSystemList";
import { useCreateTrack } from "../../hooks/useTracks";

/**
 * Admin page for creating a track; opens its editor once created
 * Route: /admin/systems/:systemSlug/tracks/new
 */
const AdminTrackNew: React.FC = () => {
  const { systemSlug = "" } = useParams<{ systemSlug: string }>();
  // Thresholds apply conditions from the system's list
  const conditions = useSystemList(systemSlug, "conditions");
  const {
    mutate: createTrack,
    isPending: isCreating,
    error: createError,
  } = useCreateTrack(systemSlug);

  if (conditions.isPending) return <Loading className="content-wrap" />;
  if (conditions.isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {conditions.error.message}</div>
      </div>
    );
  }

  return (
    <TrackForm
      systemSlug={systemSlug}
      conditions={conditions.data}
      isSaving={isCreating}
      saveError={createError?.message}
      onSubmit={createTrack}
    />
  );
};

export default AdminTrackNew;
