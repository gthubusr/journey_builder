import { apiClient } from "@/api/apiClient";
import { BlueprintService } from "@/services/BlueprintService";
import { GlobalDataService } from "@/services/GlobalDataService";

/** Shared service instances, wired to the app's HttpClient. */
export const blueprintService = new BlueprintService(apiClient);
export const globalDataService = new GlobalDataService();
