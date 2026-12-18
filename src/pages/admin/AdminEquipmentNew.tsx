import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { EquipmentInput } from "@mod20/types";

import { AdminEquipmentForm } from "../../components/AdminEquipmentForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useCreateEquipment } from "../../hooks/useCreateEquipment";
import { useSystem } from "../../hooks/useProvider";

// Images picked in the media library before the item exists
type EquipmentImageFields = Pick<EquipmentInput, "images">;

/**
 * Admin page for creating an item of equipment
 * Route: /admin/systems/:systemSlug/equipment/new
 */
const AdminEquipmentNew: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending: systemPending } = useSystem();
  const { mutate: createEquipment, isPending: isCreating } = useCreateEquipment(systemSlug as string);
  const [imageFields, setImageFields] = useState<EquipmentImageFields>({ images: [] });

  if (systemPending || !system) return <Loading className="content-wrap" />;

  const updateImageField = async (fieldKey: string, value: unknown) => {
    setImageFields((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return (
    <MediaLibraryProvider
      entityType="equipment"
      entityData={imageFields}
      queryKey={["equipment-item", "new"]}
      updateEntity={updateImageField}
      isUpdating={isCreating}
      systemId={system.id}
    >
      <AdminEquipmentForm
        system={system}
        isUpdating={isCreating}
        optimisticData={null}
        onSubmit={(input) => createEquipment({ ...input, ...imageFields })}
      />
    </MediaLibraryProvider>
  );
};

export default AdminEquipmentNew;
