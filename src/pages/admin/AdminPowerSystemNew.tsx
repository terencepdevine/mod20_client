import React from "react";
import { useParams } from "react-router-dom";

import { AdminPowerSystemForm } from "../../components/AdminPowerSystemForm";
import Loading from "../../components/Loading/Loading";
import { useCreatePowerSystem } from "../../hooks/useCreatePowerSystem";
import { useSystem } from "../../hooks/useProvider";

/**
 * Admin page for creating a power system. It starts with the 5e labels and
 * rules, and no categories, components or tables.
 * Route: /admin/systems/:systemSlug/power-systems/new
 */
const AdminPowerSystemNew: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending: systemPending } = useSystem();
  const { mutate: createPowerSystem, isPending: isCreating } = useCreatePowerSystem(systemSlug as string);

  if (systemPending || !system) return <Loading className="content-wrap" />;

  return (
    <AdminPowerSystemForm system={system} isUpdating={isCreating} optimisticData={null} onSubmit={createPowerSystem} />
  );
};

export default AdminPowerSystemNew;
