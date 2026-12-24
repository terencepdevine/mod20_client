import { createContext, ReactNode } from "react";
import { ContextType, PowerType } from "@mod20/types";
import { useQuery } from "@tanstack/react-query";
import { powerQuery } from "../loaders/powerLoader";

export const PowerContext = createContext<ContextType<PowerType> | undefined>(undefined);

export const PowerProvider: React.FC<{
  systemSlug: string;
  powerSlug: string;
  children: ReactNode;
}> = ({ systemSlug, powerSlug, children }) => {
  const { data, isPending, isFetching, isError, error, refetch } = useQuery(
    powerQuery(systemSlug, powerSlug),
  );

  return (
    <PowerContext.Provider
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
    </PowerContext.Provider>
  );
};
