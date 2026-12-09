import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { RaceInput } from "@mod20/types";

import { useSystem } from "../../hooks/useProvider";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { AdminRaceForm } from "../../components/AdminRaceForm/AdminRaceForm";
import Loading from "../../components/Loading/Loading";
import { useCreateRace } from "../../hooks/useCreateRace";
import { RaceFormData, raceFormToInput } from "../../types/adminTypes";

// Images picked in the media library before the race exists
type RaceImageFields = Pick<RaceInput, "backgroundImageId" | "images">;

const AdminRaceNew: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const {
    data: system,
    isPending: systemPending,
    isError,
    error,
  } = useSystem();
  const { mutate: createRace, isPending: isCreating } = useCreateRace(
    systemSlug as string,
  );
  const [imageFields, setImageFields] = useState<RaceImageFields>({
    backgroundImageId: null,
    images: [],
  });

  if (systemPending || !system) {
    return <Loading className="content-wrap" />;
  }
  if (isError && error !== null) {
    return (
      <div className="content-wrap">
        <div className="error-message">
          Error: {error.message || "Something went wrong"}
        </div>
      </div>
    );
  }

  const updateImageField = async (fieldKey: string, value: unknown) => {
    setImageFields((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  const handleFormSubmit = (formData: RaceFormData) => {
    createRace({ ...raceFormToInput(formData), ...imageFields });
  };

  return (
    <MediaLibraryProvider
      entityType="race"
      entityData={imageFields}
      queryKey={["race", "new"]}
      updateEntity={updateImageField}
      isUpdating={isCreating}
      systemId={system.id}
    >
      <AdminRaceForm
        system={system}
        isUpdating={isCreating}
        optimisticData={null}
        onSubmit={handleFormSubmit}
      />
    </MediaLibraryProvider>
  );
};

export default AdminRaceNew;
