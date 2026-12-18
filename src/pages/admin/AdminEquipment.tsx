import React from "react";
import { useParams } from "react-router-dom";
import { EquipmentInput } from "@mod20/types";

import { AdminEquipmentForm } from "../../components/AdminEquipmentForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useDeleteEquipment } from "../../hooks/useDeleteEquipment";
import { useEquipmentMutation } from "../../hooks/useEquipmentMutation";
import { useEquipment, useSystem } from "../../hooks/useProvider";
import { equipmentQueryKey } from "../../loaders/equipmentLoader";
import { EquipmentProvider } from "../../provider/EquipmentProvider";

/**
 * Admin page for one item of equipment
 * Route: /admin/systems/:systemSlug/equipment/:equipmentSlug
 */
const AdminEquipment: React.FC = () => {
  const { systemSlug, equipmentSlug } = useParams();

  if (!systemSlug || !equipmentSlug) {
    return <div className="error-message">Error: Missing required parameters</div>;
  }

  // Keyed so a rename (new slug) starts from a fresh page
  return (
    <EquipmentProvider key={equipmentSlug} systemSlug={systemSlug} equipmentSlug={equipmentSlug}>
      <AdminEquipmentContent systemSlug={systemSlug} equipmentSlug={equipmentSlug} />
    </EquipmentProvider>
  );
};

const AdminEquipmentContent: React.FC<{ systemSlug: string; equipmentSlug: string }> = ({
  systemSlug,
  equipmentSlug,
}) => {
  const { data: system, isPending: systemPending } = useSystem();
  const { data: item, isPending, isError, error } = useEquipment();
  const { mutate, isUpdating, optimisticData, localImageChanges, updateEquipmentField } =
    useEquipmentMutation(systemSlug, equipmentSlug);
  const { mutate: deleteEquipment, isPending: isDeleting } = useDeleteEquipment(systemSlug);

  if (isPending || systemPending || !system) return <Loading className="content-wrap" />;
  if (isError || !item) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error?.message || "Something went wrong"}</div>
      </div>
    );
  }

  const handleFormSubmit = (input: EquipmentInput) => mutate({ ...input, ...localImageChanges });

  return (
    <MediaLibraryProvider
      entityType="equipment"
      entityData={{ ...item, ...localImageChanges }}
      queryKey={equipmentQueryKey(systemSlug, equipmentSlug)}
      updateEntity={updateEquipmentField}
      isUpdating={isUpdating}
      systemId={system.id}
    >
      <AdminEquipmentForm
        item={item}
        system={system}
        isUpdating={isUpdating}
        optimisticData={optimisticData}
        onSubmit={handleFormSubmit}
        onDelete={() => deleteEquipment({ equipmentSlug })}
        isDeleting={isDeleting}
      />
    </MediaLibraryProvider>
  );
};

export default AdminEquipment;
