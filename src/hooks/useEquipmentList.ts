import { useQuery } from "@tanstack/react-query";
import { equipmentListQuery } from "../loaders/equipmentLoader";
import { EquipmentListQuery } from "../services/apiEquipment";

/**
 * A system's items as summaries, sorted by name, for a search and filters.
 * Without a query every item: the item pickers share that one fetch.
 */
export const useEquipmentList = (systemSlug: string, query: EquipmentListQuery = {}) =>
  useQuery(equipmentListQuery(systemSlug, query));
