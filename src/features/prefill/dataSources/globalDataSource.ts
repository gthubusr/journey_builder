import { DataSourceId } from "@/features/prefill/constants";
import type { DataSource } from "@/features/prefill/types";
import type { GlobalDataService } from "@/services/GlobalDataService";

/**
 * Offers global properties (not tied to any form), one group per category.
 * Async: it asks GlobalDataService, which could be backed by an API.
 */
export function createGlobalDataSource(service: GlobalDataService): DataSource {
  return {
    id: DataSourceId.GlobalData,
    label: "Global data",
    async getOptionGroups({ signal }) {
      const groups = await service.getPropertyGroups(signal);
      return groups.map((group) => ({
        id: group.id,
        label: group.label,
        options: group.properties.map((property) => ({
          key: `${group.id}.${property.key}`,
          label: property.key,
        })),
      }));
    },
  };
}
