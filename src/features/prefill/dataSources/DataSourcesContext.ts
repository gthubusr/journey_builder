import { createContext, useContext } from "react";
import type { DataSource } from "@/features/prefill/types";

/**
 * The active data sources, provided once near the root of the app (see
 * app/AppProviders.tsx). Tests can provide a different list, which is how
 * the UI is tested with any combination of sources.
 */
export const DataSourcesContext = createContext<readonly DataSource[] | null>(null);

export function useDataSources(): readonly DataSource[] {
  const sources = useContext(DataSourcesContext);
  if (!sources) {
    throw new Error("useDataSources must be used inside <DataSourcesContext>");
  }
  return sources;
}
