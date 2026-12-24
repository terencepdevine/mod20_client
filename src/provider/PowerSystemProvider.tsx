import { createContext, ReactNode } from "react";
import { ContextType, PowerSystemType } from "@mod20/types";
import { useQuery } from "@tanstack/react-query";
import { powerSystemQuery } from "../loaders/powerSystemLoader";

export const PowerSystemContext = createContext<ContextType<PowerSystemType> | undefined>(undefined);

export const PowerSystemProvider: React.FC<{
  systemSlug: string;
  powerSystemSlug: string;
  children: ReactNode;
}> = ({ systemSlug, powerSystemSlug, children }) => {
  const { data, isPending, isFetching, isError, error, refetch } = useQuery(
    powerSystemQuery(systemSlug, powerSystemSlug),
  );

  return (
    <PowerSystemContext.Provider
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
    </PowerSystemContext.Provider>
  );
};
