import { apiClient } from "@/api/apiClient";
import { BlueprintService } from "@/services/BlueprintService";

/** Shared service instances, wired to the app's HttpClient. */
export const blueprintService = new BlueprintService(apiClient);
