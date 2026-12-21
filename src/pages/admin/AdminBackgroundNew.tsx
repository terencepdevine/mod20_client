import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { BackgroundInput } from "@mod20/types";

import { AdminBackgroundForm } from "../../components/AdminBackgroundForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useCreateBackground } from "../../hooks/useCreateBackground";
import { useSystem } from "../../hooks/useProvider";

// Images picked in the media library before the background exists
type BackgroundImageFields = Pick<BackgroundInput, "images" | "backgroundImageId">;

/**
 * Admin page for creating a background. Its backgroundures are added once it is saved.
 * Route: /admin/systems/:systemSlug/backgrounds/new
 */
const AdminBackgroundNew: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending: systemPending } = useSystem();
  const { mutate: createBackground, isPending: isCreating } = useCreateBackground(systemSlug as string);
  const [imageFields, setImageFields] = useState<BackgroundImageFields>({ images: [] });

  if (systemPending || !system) return <Loading className="content-wrap" />;

  const updateImageField = async (fieldKey: string, value: unknown) => {
    setImageFields((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return (
    <MediaLibraryProvider
      entityType="background"
      entityData={imageFields}
      queryKey={["background", "new"]}
      updateEntity={updateImageField}
      isUpdating={isCreating}
      systemId={system.id}
    >
      <AdminBackgroundForm
        system={system}
        isUpdating={isCreating}
        optimisticData={null}
        onSubmit={(input) => createBackground({ ...input, ...imageFields })}
      />
    </MediaLibraryProvider>
  );
};

export default AdminBackgroundNew;
