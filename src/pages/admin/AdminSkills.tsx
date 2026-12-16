import React from "react";
import { useParams } from "react-router-dom";

import Loading from "../../components/Loading/Loading";
import { SkillListForm } from "../../components/SkillListForm";
import { useSystem } from "../../hooks/useProvider";
import { useSaveSkills } from "../../hooks/useSaveAbilitiesSkills";

/**
 * Admin page for a system's skills
 * Route: /admin/systems/:systemSlug/skills
 */
const AdminSkills: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending, isError, error } = useSystem();
  const { mutate: saveSkills, isPending: isSaving } = useSaveSkills(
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
    <SkillListForm
      systemSlug={systemSlug as string}
      skills={system.gameplay?.skills ?? []}
      abilities={system.gameplay?.abilities ?? []}
      isSaving={isSaving}
      onSave={saveSkills}
    />
  );
};

export default AdminSkills;
