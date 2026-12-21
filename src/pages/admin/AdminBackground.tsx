import React from "react";
import { useParams } from "react-router-dom";
import { BackgroundInput } from "@mod20/types";

import { AdminBackgroundForm } from "../../components/AdminBackgroundForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useDeleteBackground } from "../../hooks/useDeleteBackground";
import { useBackgroundMutation } from "../../hooks/useBackgroundMutation";
import { useBackground, useSystem } from "../../hooks/useProvider";
import { backgroundQueryKey } from "../../loaders/backgroundLoader";
import { BackgroundProvider } from "../../provider/BackgroundProvider";

/**
 * Admin page for one background
 * Route: /admin/systems/:systemSlug/backgrounds/:backgroundSlug
 */
const AdminBackground: React.FC = () => {
  const { systemSlug, backgroundSlug } = useParams();

  if (!systemSlug || !backgroundSlug) {
    return <div className="error-message">Error: Missing required parameters</div>;
  }

  // Keyed so a rename (new slug) starts from a fresh page
  return (
    <BackgroundProvider key={backgroundSlug} systemSlug={systemSlug} backgroundSlug={backgroundSlug}>
      <AdminBackgroundContent systemSlug={systemSlug} backgroundSlug={backgroundSlug} />
    </BackgroundProvider>
  );
};

const AdminBackgroundContent: React.FC<{ systemSlug: string; backgroundSlug: string }> = ({ systemSlug, backgroundSlug }) => {
  const { data: system, isPending: systemPending } = useSystem();
  const { data: background, isPending, isError, error, refetch } = useBackground();
  const { mutate, isUpdating, optimisticData, localImageChanges, updateBackgroundField } = useBackgroundMutation(
    systemSlug,
    backgroundSlug,
  );
  const { mutate: deleteBackground, isPending: isDeleting } = useDeleteBackground(systemSlug);

  if (isPending || systemPending || !system) return <Loading className="content-wrap" />;
  if (isError || !background) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error?.message || "Something went wrong"}</div>
      </div>
    );
  }

  const handleFormSubmit = (input: BackgroundInput) => mutate({ ...input, ...localImageChanges });

  return (
    <MediaLibraryProvider
      entityType="background"
      entityData={{ ...background, ...localImageChanges }}
      queryKey={backgroundQueryKey(systemSlug, backgroundSlug)}
      updateEntity={updateBackgroundField}
      isUpdating={isUpdating}
      systemId={system.id}
    >
      <AdminBackgroundForm
        background={background}
        system={system}
        isUpdating={isUpdating}
        optimisticData={optimisticData}
        onSubmit={handleFormSubmit}
        onDelete={() => deleteBackground({ backgroundSlug })}
        isDeleting={isDeleting}
        onRefetch={refetch}
      />
    </MediaLibraryProvider>
  );
};

export default AdminBackground;
