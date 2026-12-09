import { createContext, ReactNode } from "react";
import { ContextType, TraitType } from "@mod20/types";
import { useQuery } from "@tanstack/react-query";
import { traitQuery } from "../hooks/useTraits";

export const TraitContext = createContext<ContextType<TraitType> | undefined>(
  undefined,
);

export const TraitProvider: React.FC<{
  systemSlug: string;
  sectionSlug: string;
  children: ReactNode;
}> = ({ systemSlug, sectionSlug, children }) => {
  const { data, isPending, isError, error } = useQuery(
    traitQuery(systemSlug, sectionSlug),
  );

  return (
    <TraitContext.Provider
      value={{
        data: data || null,
        isPending,
        isError,
        error: error as Error | null,
      }}
    >
      {children}
    </TraitContext.Provider>
  );
};
