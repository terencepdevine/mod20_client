import React, { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Button, Search } from "@mds/ui";
import { PowerSystemType, SystemType } from "@mod20/types";

import Card from "../../components/Card/Card";
import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Loading from "../../components/Loading/Loading";
import Select from "../../components/Select/Select";
import { useCastingLabels } from "../../hooks/useCastingLabels";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { usePowers } from "../../hooks/usePowers";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import { useSystem } from "../../hooks/useProvider";
import { powerText } from "../../utils/powerText";
import "./AdminPowers.scss";

interface PowerTableProps {
  systemSlug: string;
  system: SystemType;
  powerSystem: PowerSystemType;
}

// One power system's powers, by tier then name, worded by its labels. The
// API searches once typing pauses.
const PowerTable: React.FC<PowerTableProps> = ({ systemSlug, system, powerSystem }) => {
  const words = useCastingLabels(powerSystem);
  const [search, setSearch] = useState("");
  const searched = useDebouncedValue(search.trim());
  const { data, isPending, isError, error } = usePowers(systemSlug, { powerSystem: powerSystem.id, search: searched || undefined });
  const shown = data?.powers ?? [];

  return (
    <Card>
      <div className="admin-powers__toolbar">
        <Search
          className="admin-powers__search"
          placeholder="Search by name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Button href={`/admin/systems/${systemSlug}/powers/new?powerSystem=${powerSystem.slug}`} variant="primary" size="s">
          Create New {words.power}
        </Button>
      </div>

      {isError ? (
        <div className="error-message">Error: {error.message || "Something went wrong"}</div>
      ) : isPending ? (
        <Loading />
      ) : shown.length === 0 ? (
        <p className="admin-powers__empty text-m">{searched ? "Nothing matches." : `No ${words.lower(words.powers)} yet.`}</p>
      ) : (
        <table className="admin-powers__table text-s">
          <thead>
            <tr className="text-s--bold">
              <th>Name</th>
              <th>{powerSystem.labels.tier}</th>
              <th>Casting Time</th>
              <th>Lists</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((power) => {
              const texts = powerText(power, words, system.gameplay);
              return (
                <tr key={power.id}>
                  <td>
                    <Link to={`/admin/systems/${systemSlug}/powers/${power.slug}`}>{power.name}</Link>
                  </td>
                  <td>{texts.tierCategory}</td>
                  <td>{texts.castingTime}</td>
                  <td>{[...power.roles, ...power.subroles].join(", ") || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Card>
  );
};

/**
 * Admin list of a system's powers, one power system at a time
 * (?powerSystem=<slug>, the first by default), by tier then name
 * Route: /admin/systems/:systemSlug/powers
 */
const AdminPowers: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const [params, setParams] = useSearchParams();
  const { data: system, isPending: systemPending } = useSystem();
  const { data: powerSystems, isPending: powerSystemsPending } = usePowerSystems(systemSlug as string);

  if (systemPending || powerSystemsPending || !system || !powerSystems) {
    return <Loading className="content-wrap" />;
  }

  const powerSystem = powerSystems.find((entry) => entry.slug === params.get("powerSystem")) ?? powerSystems[0];

  return (
    <div className="content-wrap admin-powers">
      <ContentTitle entityType={powerSystem ? powerSystem.labels.power.singular.toLowerCase() : "power"}>
        {powerSystem ? powerSystem.labels.power.plural : "Powers"}
      </ContentTitle>
      {!powerSystem ? (
        <p className="admin-powers__empty text-m">
          This system has no power systems yet. <Link to={`/admin/systems/${systemSlug}/power-systems/new`}>Create one</Link>{" "}
          first.
        </p>
      ) : (
        <>
          {powerSystems.length > 1 && (
            <Select
              id="admin-powers-power-system"
              label="Power System"
              options={powerSystems.map((entry) => ({ value: entry.slug, label: `${entry.name} (${entry.labels.power.plural})` }))}
              value={powerSystem.slug}
              onChange={(event) => setParams({ powerSystem: event.target.value }, { replace: true })}
            />
          )}
          <PowerTable
            key={powerSystem.id}
            systemSlug={systemSlug as string}
            system={system}
            powerSystem={powerSystem}
          />
        </>
      )}
    </div>
  );
};

export default AdminPowers;
