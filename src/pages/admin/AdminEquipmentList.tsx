import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EquipmentKind } from "@mod20/types";
import { Button, Search } from "@mds/ui";

import Card from "../../components/Card/Card";
import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Loading from "../../components/Loading/Loading";
import Select from "../../components/Select/Select";
import { useEquipmentList } from "../../hooks/useEquipmentList";
import { useSystem } from "../../hooks/useProvider";
import { formatPrice } from "../../utils/currency";
import {
  EQUIPMENT_KIND_LABELS,
  EQUIPMENT_KIND_OPTIONS,
  equipmentCategoryName,
  formatWeight,
  isEquipmentKind,
  matchesSearch,
} from "../../utils/equipmentUtils";
import { getEquipmentLabel } from "../../utils/systemLabels";
import "./AdminEquipmentList.scss";

/**
 * Admin list of a system's equipment: a table with each item's type,
 * category, cost and weight, sorted by name, filtered by type and searched
 * by name
 * Route: /admin/systems/:systemSlug/equipment
 */
const AdminEquipmentList: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending: systemPending } = useSystem();
  const { data: items, isPending, isError, error } = useEquipmentList(systemSlug as string);
  const [type, setType] = useState<EquipmentKind | "">("");
  const [search, setSearch] = useState("");

  if (systemPending || isPending || !system) return <Loading className="content-wrap" />;
  if (isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error.message || "Something went wrong"}</div>
      </div>
    );
  }

  const label = getEquipmentLabel(system);
  const newPath = `/admin/systems/${systemSlug}/equipment/new`;
  const shown = items.filter((item) => (!type || item.type === type) && matchesSearch(item, search));

  return (
    <div className="content-wrap admin-equipment-list">
      <ContentTitle systemSlug={systemSlug} sectionType="equipment" entityType={label.toLowerCase()}>
        {getEquipmentLabel(system, { plural: true })}
      </ContentTitle>

      <Card>
        <div className="admin-equipment-list__toolbar">
          <Search
            className="admin-equipment-list__search"
            placeholder="Search by name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            id="equipment-type-filter"
            aria-label="Type"
            options={[{ value: "", label: "All types" }, ...EQUIPMENT_KIND_OPTIONS]}
            value={type}
            onChange={(event) => setType(isEquipmentKind(event.target.value) ? event.target.value : "")}
          />
          <Button href={newPath} variant="primary" size="s">
            Create New {label}
          </Button>
        </div>

        {items.length === 0 ? (
          <p className="admin-equipment-list__empty text-m">
            No {getEquipmentLabel(system, { plural: true, lowercase: true })} yet.
          </p>
        ) : shown.length === 0 ? (
          <p className="admin-equipment-list__empty text-m">Nothing matches.</p>
        ) : (
          <table className="admin-equipment-list__table text-s">
            <thead>
              <tr className="text-s--bold">
                <th>Name</th>
                <th>Type</th>
                <th>Category</th>
                <th className="admin-equipment-list__number">Cost</th>
                <th className="admin-equipment-list__number">Weight</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link to={`/admin/systems/${systemSlug}/equipment/${item.slug}`}>{item.name}</Link>
                  </td>
                  <td>{EQUIPMENT_KIND_LABELS[item.type]}</td>
                  <td>{equipmentCategoryName(item) ?? "—"}</td>
                  <td className="admin-equipment-list__number">
                    {item.cost ? formatPrice(item.cost, system.gameplay) : "—"}
                  </td>
                  <td className="admin-equipment-list__number">
                    {item.weight !== undefined
                      ? formatWeight(item.weight, system.gameplay.units.weight.abbreviation)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default AdminEquipmentList;
