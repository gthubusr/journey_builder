/** URL paths of the backend endpoints, in one place. */

export interface BlueprintRef {
  tenantId: string;
  blueprintId: string;
}

/** `action-blueprint-graph-get` */
export function blueprintGraphPath({ tenantId, blueprintId }: BlueprintRef): string {
  return `/api/v1/${encodeURIComponent(tenantId)}/actions/blueprints/${encodeURIComponent(
    blueprintId,
  )}/graph`;
}
