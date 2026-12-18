import { createContext, ReactNode } from "react";
import { ContextType, SubroleType } from "@mod20/types";
import { useQuery } from "@tanstack/react-query";
import { subroleQuery } from "../loaders/subroleLoader";

export const SubroleContext = createContext<ContextType<SubroleType> | undefined>(undefined);

export const SubroleProvider: React.FC<{
  systemSlug: string;
  roleSlug: string;
  subroleSlug: string;
  children: ReactNode;
}> = ({ systemSlug, roleSlug, subroleSlug, children }) => {
  const { data, isPending, isFetching, isError, error, refetch } = useQuery(
    subroleQuery(systemSlug, roleSlug, subroleSlug),
  );

  return (
    <SubroleContext.Provider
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
    </SubroleContext.Provider>
  );
};
