import React from "react";
import { useParams } from "react-router-dom";

import { AdminPowerSystemForm } from "../../components/AdminPowerSystemForm";
import Loading from "../../components/Loading/Loading";
import { useDeletePowerSystem } from "../../hooks/useDeletePowerSystem";
import { usePowerSystemMutation } from "../../hooks/usePowerSystemMutation";
import { usePowerSystem, useSystem } from "../../hooks/useProvider";
import { PowerSystemProvider } from "../../provider/PowerSystemProvider";

/**
 * Admin page for one power system
 * Route: /admin/systems/:systemSlug/power-systems/:powerSystemSlug
 */
const AdminPowerSystem: React.FC = () => {
  const { systemSlug, powerSystemSlug } = useParams();

  if (!systemSlug || !powerSystemSlug) {
    return <div className="error-message">Error: Missing required parameters</div>;
  }

  // Keyed so a rename (new slug) starts from a fresh page
  return (
    <PowerSystemProvider key={powerSystemSlug} systemSlug={systemSlug} powerSystemSlug={powerSystemSlug}>
      <AdminPowerSystemContent systemSlug={systemSlug} powerSystemSlug={powerSystemSlug} />
    </PowerSystemProvider>
  );
};

const AdminPowerSystemContent: React.FC<{ systemSlug: string; powerSystemSlug: string }> = ({
  systemSlug,
  powerSystemSlug,
}) => {
  const { data: system, isPending: systemPending } = useSystem();
  const { data: powerSystem, isPending, isError, error } = usePowerSystem();
  const { mutate, isUpdating, optimisticData } = usePowerSystemMutation(systemSlug, powerSystemSlug);
  const { mutate: deletePowerSystem, isPending: isDeleting } = useDeletePowerSystem(systemSlug);

  if (isPending || systemPending || !system) return <Loading className="content-wrap" />;
  if (isError || !powerSystem) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error?.message || "Something went wrong"}</div>
      </div>
    );
  }

  return (
    <AdminPowerSystemForm
      powerSystem={powerSystem}
      system={system}
      isUpdating={isUpdating}
      optimisticData={optimisticData}
      onSubmit={mutate}
      onDelete={() => deletePowerSystem({ powerSystemSlug })}
      isDeleting={isDeleting}
    />
  );
};

export default AdminPowerSystem;
