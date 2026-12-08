import { apiClient } from "@/api/apiClient";
import type { BlueprintGraph } from "@/api/types";
import { env } from "@/config/env";

/** Path of the `action-blueprint-graph-get` endpoint. */
export function blueprintGraphPath(tenantId: string, blueprintId: string): string {
  return `/api/v1/${encodeURIComponent(tenantId)}/actions/blueprints/${encodeURIComponent(
    blueprintId,
  )}/graph`;
}

/** Fetch the blueprint graph from the mock server. */
export function fetchActionBlueprintGraph(signal?: AbortSignal): Promise<BlueprintGraph> {
  return apiClient.get<BlueprintGraph>(
    blueprintGraphPath(env.tenantId, env.blueprintId),
    {
      signal,
    },
  );
}
