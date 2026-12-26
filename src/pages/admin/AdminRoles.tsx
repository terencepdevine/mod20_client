import React from "react";
import { useParams, Link } from "react-router-dom";

import { useSystem } from "../../hooks/useProvider";
import { Button } from "@mds/ui";
import Card from "../../components/Card/Card";
import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Loading from "../../components/Loading/Loading";
import { useRoles } from "../../hooks/useRoles";
import { formatRoleSummary } from "../../utils/listSummaryText";
import { getRoleLabel } from "../../utils/systemLabels";

const AdminRoles: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const {
    data: system,
    isPending: systemPending,
    isError: systemError,
    error: systemErrorMessage,
  } = useSystem();
  const { data: roles = [] } = useRoles(systemSlug as string);

  if (systemPending) {
    return <Loading className="content-wrap" />;
  }

  if (systemError && systemErrorMessage !== null) {
    return (
      <div className="content-wrap">
        <div className="error-message">
          Error: {systemErrorMessage.message || "Something went wrong"}
        </div>
      </div>
    );
  }

  if (!system) {
    return (
      <div className="content-wrap">
        <div className="error-message">System not found</div>
      </div>
    );
  }

  const roleLabel = getRoleLabel(system);
  const rolesLabel = getRoleLabel(system, { plural: true });

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={systemSlug}
        sectionType="roles"
        entityType={getRoleLabel(system, { lowercase: true })}
      >
        {rolesLabel}
      </ContentTitle>

      <Card>
        <div className="admin-list">
          <div className="admin-list__header">
            <h3>Manage {rolesLabel}</h3>
            <Link to={`/admin/systems/${systemSlug}/roles/new`}>
              <Button variant="primary" size="s">
                Create New {roleLabel}
              </Button>
            </Link>
          </div>

          {roles.length === 0 && (
            <div className="admin-list__empty">
              <p>No {getRoleLabel(system, { plural: true, lowercase: true })} found for this system.</p>
              <Link to={`/admin/systems/${systemSlug}/roles/new`}>
                <Button variant="primary" size="s">
                  Create Your First {roleLabel}
                </Button>
              </Link>
            </div>
          )}

          {roles.length > 0 && (
            <div className="admin-list__items">
              {roles.map((role) => (
                <div key={role.id} className="admin-list__item">
                  <div className="admin-list__item-info">
                    <h4 className="admin-list__item-title">
                      <Link
                        to={`/admin/systems/${systemSlug}/roles/${role.slug}`}
                      >
                        {role.name}
                      </Link>
                    </h4>
                    <p className="admin-list__item-description">{formatRoleSummary(role, system)}</p>
                  </div>
                  <div className="admin-list__item-actions">
                    <Link
                      to={`/admin/systems/${systemSlug}/roles/${role.slug}`}
                    >
                      <Button variant="tertiary" size="s">
                        Edit
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AdminRoles;
