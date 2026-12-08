import { useMemo } from "react";
import { FormGraph } from "@/domain/graph/FormGraph";
import type { Blueprint } from "@/domain/models/blueprint";
import { JourneyBuilderWorkspace } from "@/features/journeyBuilder/JourneyBuilderWorkspace";
import { mappingsFromGraph } from "@/features/prefill/state/inputMapping";
import { PrefillMappingsProvider } from "@/features/prefill/state/PrefillMappingsProvider";

interface JourneyBuilderProps {
  blueprint: Blueprint;
}

/**
 * Sets up everything that depends on a loaded blueprint: the indexed
 * FormGraph and the prefill state (hydrated from each node's input_mapping).
 */
export function JourneyBuilder({ blueprint }: JourneyBuilderProps) {
  const graph = useMemo(() => new FormGraph(blueprint), [blueprint]);
  const initialMappings = useMemo(() => mappingsFromGraph(graph), [graph]);

  return (
    // `key` resets the prefill state if a different blueprint is loaded.
    <PrefillMappingsProvider key={blueprint.id} initialMappings={initialMappings}>
      <JourneyBuilderWorkspace graph={graph} />
    </PrefillMappingsProvider>
  );
}
