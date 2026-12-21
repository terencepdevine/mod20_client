import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Search } from "@mds/ui";

import Card from "../../components/Card/Card";
import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Loading from "../../components/Loading/Loading";
import { useBackgrounds } from "../../hooks/useBackgrounds";
import { useSystem } from "../../hooks/useProvider";
import {
  formatBackgroundAbilities,
  formatBackgroundProficiencies,
  formatFeatGrantBrief,
} from "../../utils/backgroundUtils";
import { getBackgroundLabel, getFeatLabel } from "../../utils/systemLabels";
import "./AdminBackgrounds.scss";

/**
 * Admin list of a system's backgrounds: a table with each background's
 * ability scores, feat and skills, sorted by name and searched by name
 * Route: /admin/systems/:systemSlug/backgrounds
 */
const AdminBackgrounds: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending: systemPending } = useSystem();
  const { data: backgrounds, isPending, isError, error } = useBackgrounds(systemSlug as string);
  const [search, setSearch] = useState("");

  if (systemPending || isPending || !system) return <Loading className="content-wrap" />;
  if (isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error.message || "Something went wrong"}</div>
      </div>
    );
  }

  const label = getBackgroundLabel(system);
  const featLabels = {
    singular: getFeatLabel(system, { lowercase: true }),
    plural: getFeatLabel(system, { plural: true, lowercase: true }),
  };
  const shown = backgrounds.filter((background) =>
    background.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="content-wrap admin-backgrounds">
      <ContentTitle systemSlug={systemSlug} sectionType="backgrounds" entityType={label.toLowerCase()}>
        {getBackgroundLabel(system, { plural: true })}
      </ContentTitle>

      <Card>
        <div className="admin-backgrounds__toolbar">
          <Search
            className="admin-backgrounds__search"
            placeholder="Search by name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button href={`/admin/systems/${systemSlug}/backgrounds/new`} variant="primary" size="s">
            Create New {label}
          </Button>
        </div>

        {backgrounds.length === 0 ? (
          <p className="admin-backgrounds__empty text-m">
            No {getBackgroundLabel(system, { plural: true, lowercase: true })} yet.
          </p>
        ) : shown.length === 0 ? (
          <p className="admin-backgrounds__empty text-m">Nothing matches.</p>
        ) : (
          <table className="admin-backgrounds__table text-s">
            <thead>
              <tr className="text-s--bold">
                <th>Name</th>
                <th>Ability Scores</th>
                <th>{getFeatLabel(system)}</th>
                <th>Skills</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((background) => (
                <tr key={background.id}>
                  <td>
                    <Link to={`/admin/systems/${systemSlug}/backgrounds/${background.slug}`}>{background.name}</Link>
                  </td>
                  <td>
                    {background.abilityScoreIncrease
                      ? formatBackgroundAbilities(background.abilityScoreIncrease)
                      : "—"}
                  </td>
                  <td>
                    {background.featGrants.map((grant) => formatFeatGrantBrief(grant, featLabels)).join("; ") || "—"}
                  </td>
                  <td>{formatBackgroundProficiencies(background, "skill") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default AdminBackgrounds;
