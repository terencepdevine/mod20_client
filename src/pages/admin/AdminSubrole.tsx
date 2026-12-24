import React from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { AdminSubroleForm } from "../../components/AdminSubroleForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useDeleteSubrole } from "../../hooks/useDeleteSubrole";
import { useSubrole, useSystem } from "../../hooks/useProvider";
import { useSubroleMutation } from "../../hooks/useSubroleMutation";
import { subroleQueryKey } from "../../loaders/subroleLoader";
import { roleQuery } from "../../loaders/roleLoader";
import { SubroleProvider } from "../../provider/SubroleProvider";
import { SubroleFormData, subroleFormToInput } from "../../types/adminTypes";

/**
 * Admin page for one subrole
 * Route: /admin/systems/:systemSlug/roles/:sectionSlug/subroles/:subroleSlug
 */
const AdminSubrole: React.FC = () => {
  const { systemSlug, sectionSlug, subroleSlug } = useParams();

  if (!systemSlug || !sectionSlug || !subroleSlug) {
    return <div className="error-message">Error: Missing required parameters</div>;
  }

  // Keyed so a rename (new slug) starts from a fresh page
  return (
    <SubroleProvider
      key={subroleSlug}
      systemSlug={systemSlug}
      roleSlug={sectionSlug}
      subroleSlug={subroleSlug}
    >
      <AdminSubroleContent systemSlug={systemSlug} roleSlug={sectionSlug} subroleSlug={subroleSlug} />
    </SubroleProvider>
  );
};

interface AdminSubroleContentProps {
  systemSlug: string;
  roleSlug: string;
  subroleSlug: string;
}

const AdminSubroleContent: React.FC<AdminSubroleContentProps> = ({ systemSlug, roleSlug, subroleSlug }) => {
  const { data: system, isPending: systemPending } = useSystem();
  const { data: subrole, isPending, isError, error, refetch } = useSubrole();
  const { mutate, isUpdating, optimisticData, localImageChanges, updateSubroleField } = useSubroleMutation(
    systemSlug,
    roleSlug,
    subroleSlug,
  );
  const { mutate: deleteSubrole, isPending: isDeleting } = useDeleteSubrole(systemSlug, roleSlug);
  // The role's power systems, which the subrole can't add (same cache as the role page)
  const { data: role, isPending: rolePending } = useQuery(roleQuery(systemSlug, roleSlug));

  if (isPending || systemPending || rolePending || !system || !role) return <Loading className="content-wrap" />;
  if (isError || !subrole) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error?.message || "Something went wrong"}</div>
      </div>
    );
  }

  const handleFormSubmit = (data: SubroleFormData) => {
    mutate({ ...subroleFormToInput(data), ...localImageChanges });
  };

  return (
    <MediaLibraryProvider
      entityType="subrole"
      entityData={{ ...subrole, ...localImageChanges }}
      queryKey={subroleQueryKey(systemSlug, roleSlug, subroleSlug)}
      updateEntity={updateSubroleField}
      isUpdating={isUpdating}
      systemId={system.id}
    >
      <AdminSubroleForm
        subrole={subrole}
        role={subrole.role}
        roleCasting={role.casting}
        system={system}
        isUpdating={isUpdating}
        optimisticData={optimisticData}
        onSubmit={handleFormSubmit}
        systemSlug={systemSlug}
        sectionSlug={roleSlug}
        onDelete={() => deleteSubrole({ subroleSlug })}
        isDeleting={isDeleting}
        onRefetch={refetch}
      />
    </MediaLibraryProvider>
  );
};

export default AdminSubrole;
