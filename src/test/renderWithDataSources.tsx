import { render } from "@testing-library/react";
import { StrictMode, type ReactElement } from "react";
import { getEnabledDataSources } from "@/features/prefill/dataSources/config";
import { DataSourcesContext } from "@/features/prefill/dataSources/DataSourcesContext";
import type { DataSource } from "@/features/prefill/types";

/**
 * Renders `ui` with the given data sources (default: all built-in ones),
 * inside StrictMode like the real app, so effects are exercised the same
 * way (mounted, cleaned up and mounted again) as in development.
 */
export function renderWithDataSources(
  ui: ReactElement,
  sources: readonly DataSource[] = getEnabledDataSources(),
) {
  return render(
    <StrictMode>
      <DataSourcesContext value={sources}>{ui}</DataSourcesContext>
    </StrictMode>,
  );
}
