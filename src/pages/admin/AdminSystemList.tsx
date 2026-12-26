import React from "react";
import { useParams } from "react-router-dom";
import { SystemListKind } from "@mod20/types";

import Loading from "../../components/Loading/Loading";
import { useSystem } from "../../hooks/useProvider";
import { SystemListForm } from "../../components/SystemListForm";
import { useSaveSystemList, useSystemList } from "../../hooks/useSystemList";
import { isSystemListKind, SYSTEM_LIST_META } from "../../utils/systemListUtils";

/**
 * Admin page for one system-defined list (creature types, sizes, ...)
 * Route: /admin/systems/:systemSlug/lists/:kind
 */
const AdminSystemList: React.FC = () => {
  const { systemSlug, kind } = useParams<{ systemSlug: string; kind: string }>();

  if (!systemSlug || !isSystemListKind(kind)) {
    return (
      <div className="content-wrap">
        <div className="error-message">Unknown list: {kind}</div>
      </div>
    );
  }

  // Keyed so switching lists starts from a fresh form
  return <AdminSystemListContent key={kind} systemSlug={systemSlug} kind={kind} />;
};

interface AdminSystemListContentProps {
  systemSlug: string;
  kind: SystemListKind;
}

const AdminSystemListContent: React.FC<AdminSystemListContentProps> = ({
  systemSlug,
  kind,
}) => {
  const { data: items, isPending, isError, error } = useSystemList(
    systemSlug,
    kind,
  );
  // Lists with a link (a tool's group, a weapon's category) pick each item's
  // linked item from another list
  const linkKind = SYSTEM_LIST_META[kind].link?.kind;
  const { data: linkItems = [], isLoading: linkItemsLoading } = useSystemList(
    systemSlug,
    linkKind,
  );
  const { mutate: saveList, isPending: isSaving } = useSaveSystemList(
    systemSlug,
    kind,
  );
  // A size's space is in the system's distance unit
  const { data: system } = useSystem();

  if (isPending || linkItemsLoading || !system) {
    return <Loading className="content-wrap" />;
  }

  if (isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">Error: {error.message}</div>
      </div>
    );
  }

  return (
    <SystemListForm
      kind={kind}
      systemSlug={systemSlug}
      items={items}
      linkItems={linkItems}
      distanceUnit={system.gameplay.units.distance}
      isSaving={isSaving}
      onSave={saveList}
    />
  );
};

export default AdminSystemList;
