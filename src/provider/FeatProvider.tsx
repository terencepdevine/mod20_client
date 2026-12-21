import { createContext, ReactNode } from "react";
import { ContextType, FeatType } from "@mod20/types";
import { useQuery } from "@tanstack/react-query";
import { featQuery } from "../loaders/featLoader";

export const FeatContext = createContext<ContextType<FeatType> | undefined>(undefined);

export const FeatProvider: React.FC<{
  systemSlug: string;
  featSlug: string;
  children: ReactNode;
}> = ({ systemSlug, featSlug, children }) => {
  const { data, isPending, isFetching, isError, error, refetch } = useQuery(
    featQuery(systemSlug, featSlug),
  );

  return (
    <FeatContext.Provider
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
    </FeatContext.Provider>
  );
};
