import { createContext, ReactNode } from "react";
import { ContextType, BackgroundType } from "@mod20/types";
import { useQuery } from "@tanstack/react-query";
import { backgroundQuery } from "../loaders/backgroundLoader";

export const BackgroundContext = createContext<ContextType<BackgroundType> | undefined>(undefined);

export const BackgroundProvider: React.FC<{
  systemSlug: string;
  backgroundSlug: string;
  children: ReactNode;
}> = ({ systemSlug, backgroundSlug, children }) => {
  const { data, isPending, isFetching, isError, error, refetch } = useQuery(
    backgroundQuery(systemSlug, backgroundSlug),
  );

  return (
    <BackgroundContext.Provider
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
    </BackgroundContext.Provider>
  );
};
