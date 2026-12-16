import React from "react";
import { useParams } from "react-router-dom";

import Loading from "../../components/Loading/Loading";
import { AbilityListForm } from "../../components/AbilityListForm";
import { useSystem } from "../../hooks/useProvider";
import { useSaveAbilities } from "../../hooks/useSaveAbilitiesSkills";

/**
 * Admin page for a system's abilities
 * Route: /admin/systems/:systemSlug/abilities
 */
const AdminAbilities: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending, isError, error } = useSystem();
  const { mutate: saveAbilities, isPending: isSaving } = useSaveAbilities(
    systemSlug as string,
  );

  if (isPending) return <Loading className="content-wrap" />;
  if (isError || !system) {
    return (
      <div className="content-wrap">
        <div className="error-message">
          Error: {error?.message ?? "System not found"}
        </div>
      </div>
    );
  }

  return (
    <AbilityListForm
      systemSlug={systemSlug as string}
      abilities={system.gameplay?.abilities ?? []}
      isSaving={isSaving}
      onSave={saveAbilities}
    />
  );
};

export default AdminAbilities;
