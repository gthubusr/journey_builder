import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { getEnabledDataSources } from "@/features/prefill/dataSources/config";
import { DataSourcesContext } from "@/features/prefill/dataSources/DataSourcesContext";
import type { DataSource } from "@/features/prefill/types";

/** Renders `ui` with the given data sources (default: all built-in ones). */
export function renderWithDataSources(
  ui: ReactElement,
  sources: readonly DataSource[] = getEnabledDataSources(),
) {
  return render(<DataSourcesContext value={sources}>{ui}</DataSourcesContext>);
}
