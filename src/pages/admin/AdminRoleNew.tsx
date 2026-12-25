import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { RoleInput } from "@mod20/types";

import { useSystem } from "../../hooks/useProvider";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { AdminRoleForm } from "../../components/AdminRoleForm/AdminRoleForm";
import Loading from "../../components/Loading/Loading";
import { useCreateRole } from "../../hooks/useCreateRole";
import { RoleFormData, roleFormToInput } from "../../types/adminTypes";

// Images picked in the media library before the role exists
type RoleImageFields = Pick<RoleInput, "backgroundImageId" | "images">;

const AdminRoleNew: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const {
    data: system,
    isPending: systemPending,
    isError,
    error,
  } = useSystem();
  const { mutate: createRole, isPending: isCreating, error: saveError } = useCreateRole(
    systemSlug as string,
  );
  const [imageFields, setImageFields] = useState<RoleImageFields>({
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

  const handleFormSubmit = (formData: RoleFormData) => {
    createRole({ ...roleFormToInput(formData), ...imageFields });
  };

  return (
    <MediaLibraryProvider
      entityType="role"
      entityData={imageFields}
      updateEntity={updateImageField}
      isUpdating={isCreating}
      systemId={system.id}
    >
      <AdminRoleForm
        system={system}
        isUpdating={isCreating}
        optimisticData={null}
        onSubmit={handleFormSubmit}
        saveError={saveError}
      />
    </MediaLibraryProvider>
  );
};

export default AdminRoleNew;
