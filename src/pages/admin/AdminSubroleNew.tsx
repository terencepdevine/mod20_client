import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { SubroleInput } from "@mod20/types";

import { AdminSubroleForm } from "../../components/AdminSubroleForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useCreateSubrole } from "../../hooks/useCreateSubrole";
import { useRole, useSystem } from "../../hooks/useProvider";
import { RoleProvider } from "../../provider/RoleProvider";
import { SubroleFormData, subroleFormToInput } from "../../types/adminTypes";

// Images picked in the media library before the subrole exists
type SubroleImageFields = Pick<SubroleInput, "backgroundImageId" | "images">;

/**
 * Admin page for creating a subrole of a role
 * Route: /admin/systems/:systemSlug/roles/:sectionSlug/subroles/new
 */
const AdminSubroleNew: React.FC = () => {
  const { systemSlug, sectionSlug } = useParams();

  if (!systemSlug || !sectionSlug) {
    return <div className="error-message">Error: Missing required parameters</div>;
  }

  return (
    <RoleProvider systemSlug={systemSlug} sectionSlug={sectionSlug}>
      <AdminSubroleNewContent systemSlug={systemSlug} roleSlug={sectionSlug} />
    </RoleProvider>
  );
};

const AdminSubroleNewContent: React.FC<{ systemSlug: string; roleSlug: string }> = ({
  systemSlug,
  roleSlug,
}) => {
  const { data: system, isPending: systemPending } = useSystem();
  const { data: role, isPending: rolePending, isError, error } = useRole();
  const { mutate: createSubrole, isPending: isCreating } = useCreateSubrole(systemSlug, roleSlug);
  const [imageFields, setImageFields] = useState<SubroleImageFields>({
    backgroundImageId: null,
    images: [],
  });

  if (systemPending || rolePending || !system) return <Loading className="content-wrap" />;
  if (isError || !role) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error?.message || "Something went wrong"}</div>
      </div>
    );
  }

  const updateImageField = async (fieldKey: string, value: unknown) => {
    setImageFields((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  const handleFormSubmit = (data: SubroleFormData) => {
    createSubrole({ ...subroleFormToInput(data), ...imageFields });
  };

  return (
    <MediaLibraryProvider
      entityType="subrole"
      entityData={imageFields}
      queryKey={["subrole", "new"]}
      updateEntity={updateImageField}
      isUpdating={isCreating}
      systemId={system.id}
    >
      <AdminSubroleForm
        role={role}
        roleCasting={role.casting}
        system={system}
        isUpdating={isCreating}
        optimisticData={null}
        onSubmit={handleFormSubmit}
      />
    </MediaLibraryProvider>
  );
};

export default AdminSubroleNew;
