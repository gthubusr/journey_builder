import { env } from "@/config/env";
import { DataSourceId } from "@/features/prefill/constants";
import { createDataSourceRegistry } from "@/features/prefill/dataSources/createDataSourceRegistry";
import type { DataSource } from "@/features/prefill/types";

/** Active data sources, in display order, when nothing else is configured. */
export const DEFAULT_DATA_SOURCE_IDS: readonly string[] = [
  DataSourceId.DirectDependencies,
  DataSourceId.TransitiveDependencies,
  DataSourceId.GlobalData,
];

/**
 * Which data sources are active is configuration, not code:
 * set VITE_PREFILL_DATA_SOURCES (comma-separated ids) to choose any
 * combination and order, e.g. "global-data,direct-dependencies".
 */
export function getEnabledDataSources(
  ids: readonly string[] = env.prefillDataSourceIds ?? DEFAULT_DATA_SOURCE_IDS,
): DataSource[] {
  return createDataSourceRegistry().resolve(ids);
}
