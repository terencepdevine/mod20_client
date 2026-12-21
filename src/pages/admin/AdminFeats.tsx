import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Search } from "@mds/ui";

import Card from "../../components/Card/Card";
import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Loading from "../../components/Loading/Loading";
import Select from "../../components/Select/Select";
import { useFeats } from "../../hooks/useFeats";
import { useSystem } from "../../hooks/useProvider";
import { useSystemList } from "../../hooks/useSystemList";
import { formatFeatPrerequisites } from "../../utils/featUtils";
import { getFeatLabel } from "../../utils/systemLabels";
import "./AdminFeats.scss";

/**
 * Admin list of a system's feats: a table with each feat's category and
 * prerequisites, sorted by name, filtered by category and searched by name
 * Route: /admin/systems/:systemSlug/feats
 */
const AdminFeats: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending: systemPending } = useSystem();
  const { data: feats, isPending, isError, error } = useFeats(systemSlug as string);
  const { data: categories = [] } = useSystemList(systemSlug as string, "feat-categories");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");

  if (systemPending || isPending || !system) return <Loading className="content-wrap" />;
  if (isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error.message || "Something went wrong"}</div>
      </div>
    );
  }

  const label = getFeatLabel(system);
  const shown = feats.filter(
    (feat) =>
      (!category || feat.category.id === category) &&
      feat.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="content-wrap admin-feats">
      <ContentTitle systemSlug={systemSlug} sectionType="feats" entityType={label.toLowerCase()}>
        {getFeatLabel(system, { plural: true })}
      </ContentTitle>

      <Card>
        <div className="admin-feats__toolbar">
          <Search
            className="admin-feats__search"
            placeholder="Search by name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            id="feat-category-filter"
            aria-label="Category"
            options={[
              { value: "", label: "All categories" },
              ...categories.map((entry) => ({ value: entry.id, label: entry.name })),
            ]}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          />
          <Button href={`/admin/systems/${systemSlug}/feats/new`} variant="primary" size="s">
            Create New {label}
          </Button>
        </div>

        {feats.length === 0 ? (
          <p className="admin-feats__empty text-m">
            No {getFeatLabel(system, { plural: true, lowercase: true })} yet.
          </p>
        ) : shown.length === 0 ? (
          <p className="admin-feats__empty text-m">Nothing matches.</p>
        ) : (
          <table className="admin-feats__table text-s">
            <thead>
              <tr className="text-s--bold">
                <th>Name</th>
                <th>Category</th>
                <th>Prerequisites</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((feat) => (
                <tr key={feat.id}>
                  <td>
                    <Link to={`/admin/systems/${systemSlug}/feats/${feat.slug}`}>{feat.name}</Link>
                  </td>
                  <td>{feat.category.name}</td>
                  <td>{formatFeatPrerequisites(feat.prerequisites) || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default AdminFeats;
