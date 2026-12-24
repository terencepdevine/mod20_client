import React from "react";
import { useParams } from "react-router-dom";
import { PowerInput } from "@mod20/types";

import { AdminPowerForm } from "../../components/AdminPowerForm";
import Loading from "../../components/Loading/Loading";
import { MediaLibraryProvider } from "../../components/MediaLibrary/MediaLibraryProvider";
import { useDeletePower } from "../../hooks/useDeletePower";
import { usePowerMutation } from "../../hooks/usePowerMutation";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import { usePower, useSystem } from "../../hooks/useProvider";
import { powerQueryKey } from "../../loaders/powerLoader";
import { PowerProvider } from "../../provider/PowerProvider";

/**
 * Admin page for one power
 * Route: /admin/systems/:systemSlug/powers/:powerSlug
 */
const AdminPower: React.FC = () => {
  const { systemSlug, powerSlug } = useParams();

  if (!systemSlug || !powerSlug) {
    return <div className="error-message">Error: Missing required parameters</div>;
  }

  // Keyed so a rename (new slug) starts from a fresh page
  return (
    <PowerProvider key={powerSlug} systemSlug={systemSlug} powerSlug={powerSlug}>
      <AdminPowerContent systemSlug={systemSlug} powerSlug={powerSlug} />
    </PowerProvider>
  );
};

const AdminPowerContent: React.FC<{ systemSlug: string; powerSlug: string }> = ({ systemSlug, powerSlug }) => {
  const { data: system, isPending: systemPending } = useSystem();
  const { data: power, isPending, isError, error } = usePower();
  const { data: powerSystems, isPending: powerSystemsPending } = usePowerSystems(systemSlug);
  const { mutate, isUpdating, optimisticData, localImageChanges, updatePowerField } = usePowerMutation(
    systemSlug,
    powerSlug,
  );
  const { mutate: deletePower, isPending: isDeleting } = useDeletePower(systemSlug);

  if (isPending || systemPending || powerSystemsPending || !system || !powerSystems) {
    return <Loading className="content-wrap" />;
  }
  if (isError || !power) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error?.message || "Something went wrong"}</div>
      </div>
    );
  }

  const handleFormSubmit = (input: PowerInput) => mutate({ ...input, ...localImageChanges });

  return (
    <MediaLibraryProvider
      entityType="power"
      entityData={{ ...power, ...localImageChanges }}
      queryKey={powerQueryKey(systemSlug, powerSlug)}
      updateEntity={updatePowerField}
      isUpdating={isUpdating}
      systemId={system.id}
    >
      <AdminPowerForm
        power={power}
        system={system}
        powerSystems={powerSystems}
        isUpdating={isUpdating}
        optimisticData={optimisticData}
        onSubmit={handleFormSubmit}
        onDelete={() => deletePower({ powerSlug })}
        isDeleting={isDeleting}
      />
    </MediaLibraryProvider>
  );
};

export default AdminPower;
