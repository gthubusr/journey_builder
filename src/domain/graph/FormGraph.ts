import type { Blueprint, FormDefinition, FormNode } from "@/domain/models/blueprint";

/**
 * Read-only view of a blueprint's DAG (directed acyclic graph) of forms.
 *
 * "Depends on" / "parent" / "upstream" all mean the same thing here: an edge
 * A -> B says A must be completed before B, so B can prefill from A.
 *
 * Lookups are indexed once in the constructor, so every query is cheap.
 * Build one instance per blueprint (the UI memoises it).
 */
export class FormGraph {
  readonly blueprint: Blueprint;
  private readonly nodesById: ReadonlyMap<string, FormNode>;
  private readonly formsById: ReadonlyMap<string, FormDefinition>;
  /** nodeId -> ids of the nodes it directly depends on. */
  private readonly parentIdsById: ReadonlyMap<string, readonly string[]>;

  constructor(blueprint: Blueprint) {
    this.blueprint = blueprint;
    this.nodesById = new Map(blueprint.nodes.map((node) => [node.id, node]));
    this.formsById = new Map(blueprint.forms.map((form) => [form.id, form]));

    const parentIds = new Map<string, string[]>();
    for (const { sourceId, targetId } of blueprint.edges) {
      // Ignore edges that point at nodes we don't have.
      if (!this.nodesById.has(sourceId) || !this.nodesById.has(targetId)) continue;
      const parents = parentIds.get(targetId) ?? [];
      parents.push(sourceId);
      parentIds.set(targetId, parents);
    }
    this.parentIdsById = parentIds;
  }

  get nodes(): readonly FormNode[] {
    return this.blueprint.nodes;
  }

  getNode(nodeId: string): FormNode | undefined {
    return this.nodesById.get(nodeId);
  }

  /** The form definition a node renders. */
  getForm(nodeId: string): FormDefinition | undefined {
    const node = this.nodesById.get(nodeId);
    return node && this.formsById.get(node.formId);
  }

  /** Forms this node depends on immediately (one edge away). */
  getDirectDependencies(nodeId: string): FormNode[] {
    return this.toNodes(this.parentIdsById.get(nodeId) ?? []);
  }

  /**
   * Forms this node depends on only indirectly (two or more edges away).
   * A form reachable both directly and indirectly counts as direct.
   */
  getTransitiveDependencies(nodeId: string): FormNode[] {
    const directIds = new Set(this.parentIdsById.get(nodeId) ?? []);
    return this.getAllDependencies(nodeId).filter((node) => !directIds.has(node.id));
  }

  /**
   * Every upstream form, nearest first (breadth-first search), each once.
   * The `visited` set also guards against cycles in malformed data.
   */
  getAllDependencies(nodeId: string): FormNode[] {
    const visited = new Set<string>();
    const queue = [...(this.parentIdsById.get(nodeId) ?? [])];

    for (let index = 0; index < queue.length; index++) {
      const currentId = queue[index]!;
      if (visited.has(currentId) || currentId === nodeId) continue;
      visited.add(currentId);
      queue.push(...(this.parentIdsById.get(currentId) ?? []));
    }
    return this.toNodes([...visited]);
  }

  /**
   * All nodes ordered so every form comes after the forms it depends on
   * (a "topological order", via Kahn's algorithm). Ties are broken by name
   * so the order is stable: A, B, C, D, E, F for the sample blueprint.
   * Nodes caught in a cycle (invalid data) are appended at the end.
   */
  getTopologicalOrder(): FormNode[] {
    const remainingParents = new Map<string, number>();
    const childIdsById = new Map<string, string[]>();
    for (const node of this.nodes) {
      const parents = this.parentIdsById.get(node.id) ?? [];
      remainingParents.set(node.id, parents.length);
      for (const parentId of parents) {
        childIdsById.set(parentId, [...(childIdsById.get(parentId) ?? []), node.id]);
      }
    }

    const byName = (a: FormNode, b: FormNode) => a.name.localeCompare(b.name);
    const ready = this.nodes.filter((node) => remainingParents.get(node.id) === 0);
    const ordered: FormNode[] = [];

    while (ready.length > 0) {
      ready.sort(byName);
      const node = ready.shift()!;
      ordered.push(node);
      for (const childId of childIdsById.get(node.id) ?? []) {
        const count = (remainingParents.get(childId) ?? 0) - 1;
        remainingParents.set(childId, count);
        if (count === 0) ready.push(this.nodesById.get(childId)!);
      }
    }

    const placed = new Set(ordered.map((node) => node.id));
    const cyclic = this.nodes.filter((node) => !placed.has(node.id)).sort(byName);
    return [...ordered, ...cyclic];
  }

  private toNodes(ids: readonly string[]): FormNode[] {
    return ids.flatMap((id) => {
      const node = this.nodesById.get(id);
      return node ? [node] : [];
    });
  }
}
