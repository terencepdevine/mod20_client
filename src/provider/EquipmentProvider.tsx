import { createContext, ReactNode } from "react";
import { ContextType, EquipmentType } from "@mod20/types";
import { useQuery } from "@tanstack/react-query";
import { equipmentQuery } from "../loaders/equipmentLoader";

export const EquipmentContext = createContext<ContextType<EquipmentType> | undefined>(undefined);

export const EquipmentProvider: React.FC<{
  systemSlug: string;
  equipmentSlug: string;
  children: ReactNode;
}> = ({ systemSlug, equipmentSlug, children }) => {
  const { data, isPending, isFetching, isError, error, refetch } = useQuery(
    equipmentQuery(systemSlug, equipmentSlug),
  );

  return (
    <EquipmentContext.Provider
      value={{
        data: data || null,
        isPending,
        isFetching,
        isError,
        error: (error as Error) || null,
        refetch,
      }}
    >
      {children}
    </EquipmentContext.Provider>
  );
};
