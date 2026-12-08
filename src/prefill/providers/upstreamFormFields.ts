import { getConfigurableFields } from "../fieldUtils";
import type { PrefillProvider } from "../types";

/** Provider id stored on every form-field mapping. */
export const FORM_FIELD_PROVIDER_ID = "form_field";

/**
 * Offers the fields of every upstream form as prefill sources, one group per
 * ancestor, badged "direct" or "transitive".
 */
export const upstreamFormFieldsProvider: PrefillProvider = {
  id: FORM_FIELD_PROVIDER_ID,
  label: "Form fields",
  getOptionGroups: ({ graph, targetNode }) => {
    const directIds = new Set(
      graph.getDirectDependencies(targetNode.id).map((node) => node.id),
    );

    return graph.getAllDependencies(targetNode.id).flatMap((node) => {
      const form = graph.getForm(node.id);
      if (!form) return [];

      return [
        {
          id: node.id,
          label: node.name,
          badge: directIds.has(node.id) ? "direct" : "transitive",
          options: getConfigurableFields(form).map((field) => ({
            key: `${node.id}:${field.key}`,
            label: field.key,
          })),
        },
      ];
    });
  },
};
