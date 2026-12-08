import { z } from "zod";
import type { FormGraph } from "@/domain/graph/FormGraph";
import type {
  FieldMappings,
  PrefillMappings,
  PrefillSource,
} from "@/features/prefill/types";

/**
 * Converts between our PrefillSource and a node's `input_mapping` as stored
 * by the server.
 *
 * ASSUMPTION: the mock data only ever has `input_mapping: {}`, so the real
 * stored format is unknown. We assume one entry per field:
 *
 *   input_mapping: { email: { source_id, option_key, label } }
 *
 * Only this file knows that format. If the real one differs, only these
 * functions change. Entries that do not match are ignored, not fatal.
 */
const storedPrefillSourceSchema = z.object({
  source_id: z.string(),
  option_key: z.string(),
  label: z.string(),
});
export type StoredPrefillSource = z.infer<typeof storedPrefillSourceSchema>;

export function fromInputMapping(
  inputMapping: Readonly<Record<string, unknown>>,
): FieldMappings {
  const fieldMappings: Record<string, PrefillSource> = {};
  for (const [fieldKey, stored] of Object.entries(inputMapping)) {
    const parsed = storedPrefillSourceSchema.safeParse(stored);
    if (parsed.success) {
      fieldMappings[fieldKey] = {
        sourceId: parsed.data.source_id,
        optionKey: parsed.data.option_key,
        label: parsed.data.label,
      };
    }
  }
  return fieldMappings;
}

export function toInputMapping(
  fieldMappings: FieldMappings,
): Record<string, StoredPrefillSource> {
  return Object.fromEntries(
    Object.entries(fieldMappings).map(([fieldKey, source]) => [
      fieldKey,
      { source_id: source.sourceId, option_key: source.optionKey, label: source.label },
    ]),
  );
}

/** Initial mappings for every node, read from the blueprint. */
export function mappingsFromGraph(graph: FormGraph): PrefillMappings {
  return Object.fromEntries(
    graph.nodes.map((node) => [node.id, fromInputMapping(node.inputMapping)]),
  );
}
