import type { FormGraph } from "@/domain/graph/FormGraph";
import type { FormNode } from "@/domain/models/blueprint";
import { DataSourceId, DependencyKind } from "@/features/prefill/constants";
import type { DataSource, PrefillOptionGroup } from "@/features/prefill/types";
import { getPrefillableFields } from "@/features/prefill/utils/prefillableFields";

/** Option key for a field of an upstream form: "<nodeId>.<fieldKey>". */
export function formFieldOptionKey(nodeId: string, fieldKey: string): string {
  return `${nodeId}.${fieldKey}`;
}

const selectDependencies: Record<
  DependencyKind,
  (graph: FormGraph, nodeId: string) => FormNode[]
> = {
  [DependencyKind.Direct]: (graph, nodeId) => graph.getDirectDependencies(nodeId),
  [DependencyKind.Transitive]: (graph, nodeId) => graph.getTransitiveDependencies(nodeId),
};

interface FormDependencySourceOptions {
  id: string;
  label: string;
  kind: DependencyKind;
}

/**
 * Builds a data source that offers the fields of upstream forms, one group
 * per form. Direct and transitive dependencies share this code and differ
 * only in which forms they select, so each can be switched on or off alone.
 */
export function createFormDependencySource({
  id,
  label,
  kind,
}: FormDependencySourceOptions): DataSource {
  return {
    id,
    label,
    getOptionGroups: ({ graph, targetNode }) =>
      selectDependencies[kind](graph, targetNode.id).flatMap(
        (node): PrefillOptionGroup[] => {
          const form = graph.getForm(node.id);
          if (!form) return [];
          return [
            {
              id: node.id,
              label: node.name,
              badge: kind,
              options: getPrefillableFields(form).map((field) => ({
                key: formFieldOptionKey(node.id, field.key),
                label: field.key,
              })),
            },
          ];
        },
      ),
  };
}

/** Fields of forms the target depends on directly (Form B for Form D). */
export const directDependencySource = createFormDependencySource({
  id: DataSourceId.DirectDependencies,
  label: "Direct dependencies",
  kind: DependencyKind.Direct,
});

/** Fields of forms the target depends on indirectly (Form A for Form D). */
export const transitiveDependencySource = createFormDependencySource({
  id: DataSourceId.TransitiveDependencies,
  label: "Transitive dependencies",
  kind: DependencyKind.Transitive,
});
