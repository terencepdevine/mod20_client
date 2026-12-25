import { useQuery } from "@tanstack/react-query";
import { systemsQuery } from "../loaders/systemsLoader";
import { SystemListQuery } from "../services/apiSystem";

/** Every system as a summary, by name, for a search (every system without one) */
export const useSystems = (query: SystemListQuery = {}) => useQuery(systemsQuery(query));
