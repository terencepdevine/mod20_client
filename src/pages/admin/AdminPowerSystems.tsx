import React from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@mds/ui";

import Card from "../../components/Card/Card";
import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Loading from "../../components/Loading/Loading";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import "./AdminPowerSystems.scss";

/**
 * Admin list of a game system's power systems, in display order: each one's
 * power and tier names and its resource tables
 * Route: /admin/systems/:systemSlug/power-systems
 */
const AdminPowerSystems: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: powerSystems, isPending, isError, error } = usePowerSystems(systemSlug as string);

  if (isPending) return <Loading className="content-wrap" />;
  if (isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error.message || "Something went wrong"}</div>
      </div>
    );
  }

  return (
    <div className="content-wrap admin-power-systems">
      <ContentTitle entityType="power system">Power Systems</ContentTitle>

      <Card>
        <div className="admin-power-systems__toolbar">
          <p className="admin-power-systems__intro text-s">
            What this system calls its spellcasting. Each power system has its own labels, rules and resource tables.
          </p>
          <Button href={`/admin/systems/${systemSlug}/power-systems/new`} variant="primary" size="s">
            Create New Power System
          </Button>
        </div>

        {powerSystems.length === 0 ? (
          <p className="admin-power-systems__empty text-m">No power systems yet.</p>
        ) : (
          <table className="admin-power-systems__table text-s">
            <thead>
              <tr className="text-s--bold">
                <th>Name</th>
                <th>Powers</th>
                <th>Highest Tier</th>
                <th>Resource Tables</th>
              </tr>
            </thead>
            <tbody>
              {powerSystems.map((powerSystem) => (
                <tr key={powerSystem.id}>
                  <td>
                    <Link to={`/admin/systems/${systemSlug}/power-systems/${powerSystem.slug}`}>{powerSystem.name}</Link>
                  </td>
                  <td>{powerSystem.labels.power.plural}</td>
                  <td>
                    {powerSystem.labels.tier} {powerSystem.maxTier}
                  </td>
                  <td>{powerSystem.resourceTables.map((table) => table.name).join(", ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default AdminPowerSystems;
