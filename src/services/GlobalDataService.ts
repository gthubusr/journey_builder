import type { JsonDataTypeName } from "@/domain/models/fieldTypes";
import { MOCK_GLOBAL_PROPERTY_GROUPS } from "@/services/mockData/globalProperties";

export interface GlobalProperty {
  key: string;
  dataType: JsonDataTypeName;
}

export interface GlobalPropertyGroup {
  id: string;
  label: string;
  properties: GlobalProperty[];
}

/**
 * Global data that is not tied to a form: Action Properties, Client
 * Organization Properties, etc.
 *
 * The brief allows any global data, so this returns local mock data. It is
 * async on purpose: when a real endpoint exists, inject the HttpClient and
 * replace the body with `this.http.get(...)` (validated like
 * BlueprintService). Nothing that uses this service has to change.
 */
export class GlobalDataService {
  async getPropertyGroups(signal?: AbortSignal): Promise<GlobalPropertyGroup[]> {
    signal?.throwIfAborted();
    return MOCK_GLOBAL_PROPERTY_GROUPS;
  }
}
