import { useCallback } from "react";
import type { FormGraph } from "@/domain/graph/FormGraph";
import type { FormNode } from "@/domain/models/blueprint";
import { useDataSources } from "@/features/prefill/dataSources/DataSourcesContext";
import { loadOptionGroups } from "@/features/prefill/utils/loadOptionGroups";
import { useAsync } from "@/hooks/useAsync";

/** Loads the option groups of every active data source for one target form. */
export function usePrefillOptions(graph: FormGraph, targetNode: FormNode) {
  const sources = useDataSources();
  const load = useCallback(
    (signal: AbortSignal) => loadOptionGroups(sources, { graph, targetNode, signal }),
    [sources, graph, targetNode],
  );
  return useAsync(load);
}
