import { useMemo, useReducer, type ReactNode } from "react";
import { prefillReducer } from "@/features/prefill/state/prefillReducer";
import {
  PrefillMappingsActionsContext,
  PrefillMappingsStateContext,
  type PrefillMappingsActions,
} from "@/features/prefill/state/PrefillMappingsContext";
import type { PrefillMappings } from "@/features/prefill/types";

interface PrefillMappingsProviderProps {
  /** Read once, on mount (e.g. hydrated from the blueprint's input_mapping). */
  initialMappings: PrefillMappings;
  children: ReactNode;
}

/**
 * Owns the prefill mappings state and shares it with every component below
 * it, so no component has to pass mappings or callbacks down manually.
 */
export function PrefillMappingsProvider({
  initialMappings,
  children,
}: PrefillMappingsProviderProps) {
  const [mappings, dispatch] = useReducer(prefillReducer, initialMappings);

  // `dispatch` never changes, so this object is created once.
  const actions = useMemo<PrefillMappingsActions>(
    () => ({
      setMapping: (nodeId, fieldKey, source) =>
        dispatch({ type: "mapping/set", nodeId, fieldKey, source }),
      clearMapping: (nodeId, fieldKey) =>
        dispatch({ type: "mapping/cleared", nodeId, fieldKey }),
    }),
    [],
  );

  return (
    <PrefillMappingsActionsContext value={actions}>
      <PrefillMappingsStateContext value={mappings}>
        {children}
      </PrefillMappingsStateContext>
    </PrefillMappingsActionsContext>
  );
}
