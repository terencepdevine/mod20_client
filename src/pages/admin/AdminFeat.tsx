import React from "react";
import { useParams } from "react-router-dom";
import { FeatInput } from "@mod20/types";

import { AdminFeatForm } from "../../components/AdminFeatForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useDeleteFeat } from "../../hooks/useDeleteFeat";
import { useFeatMutation } from "../../hooks/useFeatMutation";
import { useFeat, useSystem } from "../../hooks/useProvider";
import { featQueryKey } from "../../loaders/featLoader";
import { FeatProvider } from "../../provider/FeatProvider";

/**
 * Admin page for one feat
 * Route: /admin/systems/:systemSlug/feats/:featSlug
 */
const AdminFeat: React.FC = () => {
  const { systemSlug, featSlug } = useParams();

  if (!systemSlug || !featSlug) {
    return <div className="error-message">Error: Missing required parameters</div>;
  }

  // Keyed so a rename (new slug) starts from a fresh page
  return (
    <FeatProvider key={featSlug} systemSlug={systemSlug} featSlug={featSlug}>
      <AdminFeatContent systemSlug={systemSlug} featSlug={featSlug} />
    </FeatProvider>
  );
};

const AdminFeatContent: React.FC<{ systemSlug: string; featSlug: string }> = ({ systemSlug, featSlug }) => {
  const { data: system, isPending: systemPending } = useSystem();
  const { data: feat, isPending, isError, error, refetch } = useFeat();
  const { mutate, isUpdating, optimisticData, localImageChanges, updateFeatField } = useFeatMutation(
    systemSlug,
    featSlug,
  );
  const { mutate: deleteFeat, isPending: isDeleting } = useDeleteFeat(systemSlug);

  if (isPending || systemPending || !system) return <Loading className="content-wrap" />;
  if (isError || !feat) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error?.message || "Something went wrong"}</div>
      </div>
    );
  }

  const handleFormSubmit = (input: FeatInput) => mutate({ ...input, ...localImageChanges });

  return (
    <MediaLibraryProvider
      entityType="feat"
      entityData={{ ...feat, ...localImageChanges }}
      queryKey={featQueryKey(systemSlug, featSlug)}
      updateEntity={updateFeatField}
      isUpdating={isUpdating}
      systemId={system.id}
    >
      <AdminFeatForm
        feat={feat}
        system={system}
        isUpdating={isUpdating}
        optimisticData={optimisticData}
        onSubmit={handleFormSubmit}
        onDelete={() => deleteFeat({ featSlug })}
        isDeleting={isDeleting}
        onRefetch={refetch}
      />
    </MediaLibraryProvider>
  );
};

export default AdminFeat;
