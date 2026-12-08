import { createContext, useContext } from "react";
import type {
  FieldMappings,
  PrefillMappings,
  PrefillSource,
} from "@/features/prefill/types";

/** The operations components may perform on the mappings. */
export interface PrefillMappingsActions {
  setMapping(nodeId: string, fieldKey: string, source: PrefillSource): void;
  clearMapping(nodeId: string, fieldKey: string): void;
}

/**
 * Two contexts instead of one: components that only CHANGE mappings (e.g. a
 * clear button) subscribe to the actions, which never change, so they do
 * not re-render every time any mapping changes.
 * Both are filled in by <PrefillMappingsProvider>.
 */
export const PrefillMappingsStateContext = createContext<PrefillMappings | null>(null);
export const PrefillMappingsActionsContext = createContext<PrefillMappingsActions | null>(
  null,
);

const NO_MAPPINGS: FieldMappings = {};

/** All mappings, nodeId -> fieldKey -> source. */
export function usePrefillMappings(): PrefillMappings {
  const mappings = useContext(PrefillMappingsStateContext);
  if (!mappings) {
    throw new Error("usePrefillMappings must be used inside <PrefillMappingsProvider>");
  }
  return mappings;
}

/** The mappings of one form node. */
export function useFieldMappings(nodeId: string): FieldMappings {
  return usePrefillMappings()[nodeId] ?? NO_MAPPINGS;
}

export function usePrefillActions(): PrefillMappingsActions {
  const actions = useContext(PrefillMappingsActionsContext);
  if (!actions) {
    throw new Error("usePrefillActions must be used inside <PrefillMappingsProvider>");
  }
  return actions;
}
