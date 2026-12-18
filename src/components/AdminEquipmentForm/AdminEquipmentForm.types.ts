import { EquipmentSummary, SystemListItemType } from "@mod20/types";
import { UseFormReturn } from "react-hook-form";
import type { SelectOption } from "../Select/Select";
import type { EquipmentFormData } from "../../types/equipmentForm";

export interface EquipmentSectionProps {
  form: UseFormReturn<EquipmentFormData>;
}

// The system's other items, for pickers (without the item being edited)
export interface EquipmentItemsProps {
  items: EquipmentSummary[];
}

/** Select options for list items: "Simple", "Martial", ... */
export const listOptions = (items: SystemListItemType[]): SelectOption[] =>
  items.map((item) => ({ value: item.id, label: item.name }));
