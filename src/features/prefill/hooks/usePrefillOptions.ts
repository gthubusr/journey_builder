import { useCallback } from "react";
import type { FormGraph } from "@/domain/graph/FormGraph";
import type { FormNode } from "@/domain/models/blueprint";
import type { DataSource } from "@/features/prefill/types";
import { loadOptionGroups } from "@/features/prefill/utils/loadOptionGroups";
import { useAsync } from "@/hooks/useAsync";

/** Loads the option groups of all active data sources for one target form. */
export function usePrefillOptions(
  sources: readonly DataSource[],
  graph: FormGraph,
  targetNode: FormNode,
) {
  const load = useCallback(
    (signal: AbortSignal) => loadOptionGroups(sources, { graph, targetNode, signal }),
    [sources, graph, targetNode],
  );
  return useAsync(load);
}
