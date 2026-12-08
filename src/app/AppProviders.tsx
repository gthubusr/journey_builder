import type { ReactNode } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { getEnabledDataSources } from "@/features/prefill/dataSources/config";
import { DataSourcesContext } from "@/features/prefill/dataSources/DataSourcesContext";

// Resolved once at startup from configuration (VITE_PREFILL_DATA_SOURCES).
const dataSources = getEnabledDataSources();

/** App-wide wrappers, in one place: error boundary and shared contexts. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <DataSourcesContext value={dataSources}>{children}</DataSourcesContext>
    </ErrorBoundary>
  );
}
