import type { PrefillMappings, PrefillSource } from "@/features/prefill/types";

/**
 * Every way the prefill mappings can change, as a discriminated union:
 * the `type` field tells TypeScript (and the reducer) which shape it is.
 */
export type PrefillAction =
  | { type: "mapping/set"; nodeId: string; fieldKey: string; source: PrefillSource }
  | { type: "mapping/cleared"; nodeId: string; fieldKey: string };

/**
 * Pure function: (current state, action) -> next state. No side effects,
 * never mutates `state`, so it is trivial to unit test and React can rely
 * on reference equality to detect changes.
 */
export function prefillReducer(
  state: PrefillMappings,
  action: PrefillAction,
): PrefillMappings {
  switch (action.type) {
    case "mapping/set": {
      const { nodeId, fieldKey, source } = action;
      return { ...state, [nodeId]: { ...state[nodeId], [fieldKey]: source } };
    }
    case "mapping/cleared": {
      const { nodeId, fieldKey } = action;
      const fieldMappings = state[nodeId];
      if (!fieldMappings || !(fieldKey in fieldMappings)) return state; // nothing to do
      const remaining = { ...fieldMappings }; // copy, then change the copy
      delete remaining[fieldKey];
      return { ...state, [nodeId]: remaining };
    }
  }
}
