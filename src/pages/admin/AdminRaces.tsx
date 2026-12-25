import React from "react";
import { useParams, Link } from "react-router-dom";

import { useSystem } from "../../hooks/useProvider";
import { Button } from "@mds/ui";
import Card from "../../components/Card/Card";
import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Loading from "../../components/Loading/Loading";
import { useRaces } from "../../hooks/useRaces";
import { formatRaceSummary } from "../../utils/listSummaryText";
import { getRaceLabel } from "../../utils/systemLabels";

const AdminRaces: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const {
    data: system,
    isPending: systemPending,
    isError: systemError,
    error: systemErrorMessage,
  } = useSystem();
  const { data: races = [] } = useRaces(systemSlug as string);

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

  // What this system calls races
  const raceLabel = getRaceLabel(system);
  const racesLabel = getRaceLabel(system, { plural: true });

  return (
    <div className="content-wrap">
      <ContentTitle
        systemSlug={systemSlug}
        sectionType="races"
        entityType={getRaceLabel(system, { lowercase: true })}
      >
        {racesLabel}
      </ContentTitle>

      <Card>
        <div className="admin-list">
          <div className="admin-list__header">
            <h3>Manage {racesLabel}</h3>
            <Link to={`/admin/systems/${systemSlug}/races/new`}>
              <Button variant="primary" size="s">
                Create New {raceLabel}
              </Button>
            </Link>
          </div>

          {races.length === 0 && (
            <div className="admin-list__empty">
              <p>No {getRaceLabel(system, { plural: true, lowercase: true })} found for this system.</p>
              <Link to={`/admin/systems/${systemSlug}/races/new`}>
                <Button variant="primary" size="s">
                  Create Your First {raceLabel}
                </Button>
              </Link>
            </div>
          )}

          {races.length > 0 && (
            <div className="admin-list__items">
              {races.map((race) => (
                <div key={race.id} className="admin-list__item">
                  <div className="admin-list__item-info">
                    <h4 className="admin-list__item-title">
                      <Link
                        to={`/admin/systems/${systemSlug}/races/${race.slug}`}
                      >
                        {race.name}
                      </Link>
                    </h4>
                    <p className="admin-list__item-description">
                      {race.parentRace ? `${race.parentRace.name} ${getRaceLabel(system, { sub: true, lowercase: true })}. ` : ""}
                      {formatRaceSummary(race)}
                    </p>
                  </div>
                  <div className="admin-list__item-actions">
                    <Link
                      to={`/admin/systems/${systemSlug}/races/${race.slug}`}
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

export default AdminRaces;
