import React, { useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { PowerInput } from "@mod20/types";

import { AdminPowerForm } from "../../components/AdminPowerForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useCreatePower } from "../../hooks/useCreatePower";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import { useSystem } from "../../hooks/useProvider";

// Images picked in the media library before the power exists
type PowerImageFields = Pick<PowerInput, "images">;

/**
 * Admin page for creating a power, of the power system in ?powerSystem=
 * (a slug or id) or the first one, on the list of the role in ?role= (an id)
 * Route: /admin/systems/:systemSlug/powers/new
 */
const AdminPowerNew: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const [params] = useSearchParams();
  const { data: system, isPending: systemPending } = useSystem();
  const { data: powerSystems, isPending: powerSystemsPending } = usePowerSystems(systemSlug as string);
  const { mutate: createPower, isPending: isCreating } = useCreatePower(systemSlug as string);
  const [imageFields, setImageFields] = useState<PowerImageFields>({ images: [] });
  // Memoised: the form reloads when its initial lists change
  const role = params.get("role");
  const initialRoles = useMemo(() => (role ? [role] : undefined), [role]);

  if (systemPending || powerSystemsPending || !system || !powerSystems) return <Loading className="content-wrap" />;

  const requested = params.get("powerSystem");
  const initialPowerSystem = powerSystems.find((entry) => entry.slug === requested || entry.id === requested)?.id;

  const updateImageField = async (fieldKey: string, value: unknown) => {
    setImageFields((previous) => ({ ...previous, [fieldKey]: value }));
    return { [fieldKey]: value };
  };

  return (
    <MediaLibraryProvider
      entityType="power"
      entityData={imageFields}
      queryKey={["power", "new"]}
      updateEntity={updateImageField}
      isUpdating={isCreating}
      systemId={system.id}
    >
      <AdminPowerForm
        system={system}
        powerSystems={powerSystems}
        initialPowerSystem={initialPowerSystem}
        initialRoles={initialRoles}
        isUpdating={isCreating}
        optimisticData={null}
        onSubmit={(input) => createPower({ ...input, ...imageFields })}
      />
    </MediaLibraryProvider>
  );
};

export default AdminPowerNew;
