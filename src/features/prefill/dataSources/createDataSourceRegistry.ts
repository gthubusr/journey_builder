import { DataSourceRegistry } from "@/features/prefill/dataSources/DataSourceRegistry";
import {
  directDependencySource,
  transitiveDependencySource,
} from "@/features/prefill/dataSources/formDependencySources";
import { createGlobalDataSource } from "@/features/prefill/dataSources/globalDataSource";
import { globalDataService } from "@/services";

/** Registers every built-in data source. Add new sources here. */
export function createDataSourceRegistry(): DataSourceRegistry {
  return new DataSourceRegistry()
    .register(directDependencySource)
    .register(transitiveDependencySource)
    .register(createGlobalDataSource(globalDataService));
}
