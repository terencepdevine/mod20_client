import { PowerSystemType } from "@mod20/types";
import { castingLabels } from "./castingLabels";
import { tableRowsToForm } from "../types/powerSystemForm";

/**
 * A casting entry's resource table as class table columns: a title ("Spell
 * Slots"), the kind's column headers and one row of cell text per level,
 * empty before the start level. "0" shows as a dash.
 */
export interface CastingTableView {
  key: string;
  title: string;
  columns: string[];
  rows: string[][]; // One per level up to maxLevel
}

/**
 * The resource tables of casting entries, as class table columns. Entries
 * whose power system or table isn't found are left out.
 */
export const castingTableViews = (
  casting: Array<{ key?: string; powerSystem: string; resourceTable: string; startLevel: number }>,
  powerSystems: PowerSystemType[],
  maxLevel: number,
): CastingTableView[] =>
  casting.flatMap((entry) => {
    const powerSystem = powerSystems.find((system) => system.id === entry.powerSystem);
    const table = powerSystem?.resourceTables.find((resourceTable) => resourceTable.id === entry.resourceTable);
    if (!powerSystem || !table) return [];
    const words = castingLabels(powerSystem);
    const unit = table.kind === "pool" || table.kind === "capacity" ? table.unit : "";
    const columns = words.columns(table.kind, powerSystem.maxTier, unit);
    const tableRows = tableRowsToForm(table);
    const rows = Array.from({ length: maxLevel }, (_, level) =>
      level + 1 < entry.startLevel
        ? columns.map(() => "")
        : (tableRows[level] ?? columns.map(() => "")).map((cell) => (cell === "0" ? "-" : cell)),
    );
    return [{ key: entry.key ?? entry.powerSystem, title: words.resourceName({ kind: table.kind, unit }), columns, rows }];
  });
