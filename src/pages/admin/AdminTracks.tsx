import React from "react";
import { Link, useParams } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { TrackType } from "@mod20/types";
import { Button } from "@mds/ui";

import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Loading from "../../components/Loading/Loading";
import { SortableListRow } from "../../components/SortableListRow";
import {
  useDeleteTrack,
  useReorderTracks,
  useTracks,
} from "../../hooks/useTracks";
import "./AdminTracks.scss";

const DIRECTION_LABELS: Record<TrackType["direction"], string> = {
  "up-is-worse": "higher is worse",
  "down-is-worse": "lower is worse",
};

/**
 * Admin list of a system's tracks: drag to reorder, open one to edit
 * Route: /admin/systems/:systemSlug/tracks
 */
const AdminTracks: React.FC = () => {
  const { systemSlug = "" } = useParams<{ systemSlug: string }>();
  const { data: tracks, isPending, isError, error } = useTracks(systemSlug);
  const { mutate: reorderTracks } = useReorderTracks(systemSlug);
  const { mutate: deleteTrack } = useDeleteTrack(systemSlug);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  if (isPending) return <Loading className="content-wrap" />;
  if (isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error.message}</div>
      </div>
    );
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = tracks.map((track) => track.id);
    reorderTracks(
      arrayMove(tracks, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))),
    );
  };

  const handleDelete = (track: TrackType) => {
    if (window.confirm(`Delete the track "${track.name}"? This cannot be undone.`)) {
      deleteTrack(track);
    }
  };

  const createPath = `/admin/systems/${systemSlug}/tracks/new`;
  const editPath = (track: TrackType) =>
    `/admin/systems/${systemSlug}/tracks/${track.slug}`;

  return (
    <div className="content-wrap">
      <ContentTitle systemSlug={systemSlug}>Tracks</ContentTitle>

      <div className="admin-tracks">
        <div className="admin-tracks__header">
          <p className="admin-tracks__description">
            Values characters move along, such as Stress or Sanity, with
            thresholds that apply effects. Drag to reorder.
          </p>
          <Button variant="primary" size="s" href={createPath}>
            Create Track
          </Button>
        </div>

        {tracks.length === 0 && (
          <p className="admin-tracks__empty">This system has no tracks yet.</p>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={tracks.map((track) => track.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="admin-tracks__list">
              {tracks.map((track) => (
                <SortableListRow
                  key={track.id}
                  rowKey={track.id}
                  singular="track"
                  onRemove={() => handleDelete(track)}
                >
                  <div className="admin-tracks__item">
                    <div className="admin-tracks__item-info">
                      <Link className="admin-tracks__item-name text-md--bold" to={editPath(track)}>
                        {track.name}
                      </Link>
                      <span className="admin-tracks__item-meta">
                        {track.min} to {track.max}, starts at {track.start},{" "}
                        {DIRECTION_LABELS[track.direction]} ·{" "}
                        {track.thresholds.length === 1
                          ? "1 threshold"
                          : `${track.thresholds.length} thresholds`}
                      </span>
                    </div>
                    <Button variant="tertiary" size="s" href={editPath(track)}>
                      Edit
                    </Button>
                  </div>
                </SortableListRow>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
};

export default AdminTracks;
