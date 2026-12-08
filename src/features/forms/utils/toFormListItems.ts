import type { FormGraph } from "@/domain/graph/FormGraph";

/** What the form list needs to show for one form. */
export interface FormListItemData {
  /** Node id (one use of a form in the journey). */
  id: string;
  name: string;
  /** Names of the forms it directly depends on. */
  dependsOn: string[];
}

/** Forms in dependency order (each after the forms it depends on). */
export function toFormListItems(graph: FormGraph): FormListItemData[] {
  return graph.getTopologicalOrder().map((node) => ({
    id: node.id,
    name: node.name,
    dependsOn: graph.getDirectDependencies(node.id).map((parent) => parent.name),
  }));
}
