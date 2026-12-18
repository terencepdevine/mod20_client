import { useQuery } from "@tanstack/react-query";
import { equipmentListQuery } from "../loaders/equipmentLoader";

/**
 * Every item of a system, sorted by name
 */
export const useEquipmentList = (systemSlug: string) => useQuery(equipmentListQuery(systemSlug));
