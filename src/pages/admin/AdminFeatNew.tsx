import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { FeatInput } from "@mod20/types";

import { AdminFeatForm } from "../../components/AdminFeatForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useCreateFeat } from "../../hooks/useCreateFeat";
import { useSystem } from "../../hooks/useProvider";

// Images picked in the media library before the feat exists
type FeatImageFields = Pick<FeatInput, "images">;

/**
 * Admin page for creating a feat. Its features are added once it is saved.
 * Route: /admin/systems/:systemSlug/feats/new
 */
const AdminFeatNew: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending: systemPending } = useSystem();
  const { mutate: createFeat, isPending: isCreating } = useCreateFeat(systemSlug as string);
  const [imageFields, setImageFields] = useState<FeatImageFields>({ images: [] });

  if (systemPending || !system) return <Loading className="content-wrap" />;

  const updateImageField = async (fieldKey: string, value: unknown) => {
    setImageFields((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return (
    <MediaLibraryProvider
      entityType="feat"
      entityData={imageFields}
      queryKey={["feat", "new"]}
      updateEntity={updateImageField}
      isUpdating={isCreating}
      systemId={system.id}
    >
      <AdminFeatForm
        system={system}
        isUpdating={isCreating}
        optimisticData={null}
        onSubmit={(input) => createFeat({ ...input, ...imageFields })}
      />
    </MediaLibraryProvider>
  );
};

export default AdminFeatNew;
