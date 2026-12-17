import React from "react";
import { useParams } from "react-router-dom";
import { SystemListKind } from "@mod20/types";

import Loading from "../../components/Loading/Loading";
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
  // Lists with groups (tools) pick each item's group from another list
  const groupKind = SYSTEM_LIST_META[kind].groupKind;
  const { data: groups = [], isLoading: groupsLoading } = useSystemList(
    systemSlug,
    groupKind,
  );
  const { mutate: saveList, isPending: isSaving } = useSaveSystemList(
    systemSlug,
    kind,
  );

  if (isPending || groupsLoading) {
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
      groups={groups}
      isSaving={isSaving}
      onSave={saveList}
    />
  );
};

export default AdminSystemList;
