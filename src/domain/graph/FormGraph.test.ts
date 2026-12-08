import { describe, expect, it } from "vitest";
import { FormGraph } from "@/domain/graph/FormGraph";
import type { Blueprint } from "@/domain/models/blueprint";
import { NODE_IDS, sampleGraph } from "@/test/fixtures/blueprintGraph";

const names = (nodes: { name: string }[]) => nodes.map((node) => node.name);

describe("FormGraph (sample blueprint: A->B->D->F, A->C->E->F)", () => {
  it("returns direct dependencies: Form D depends directly on Form B only", () => {
    expect(names(sampleGraph.getDirectDependencies(NODE_IDS.FORM_D))).toEqual(["Form B"]);
  });

  it("returns transitive dependencies: Form D depends indirectly on Form A", () => {
    expect(names(sampleGraph.getTransitiveDependencies(NODE_IDS.FORM_D))).toEqual([
      "Form A",
    ]);
  });

  it("lists every ancestor once, nearest first, even when reachable by two paths", () => {
    const ancestors = names(sampleGraph.getAllDependencies(NODE_IDS.FORM_F));

    expect(ancestors.slice(0, 2).sort()).toEqual(["Form D", "Form E"]);
    expect(ancestors.slice(2, 4).sort()).toEqual(["Form B", "Form C"]);
    expect(ancestors.at(-1)).toBe("Form A");
    expect(ancestors).toHaveLength(5);
  });

  it("returns no dependencies for a root form", () => {
    expect(sampleGraph.getAllDependencies(NODE_IDS.FORM_A)).toEqual([]);
  });

  it("resolves a node to its form definition", () => {
    expect(sampleGraph.getForm(NODE_IDS.FORM_D)?.fields.map((f) => f.key)).toContain(
      "email",
    );
  });

  it("orders nodes so every form comes after the forms it depends on", () => {
    expect(names(sampleGraph.getTopologicalOrder())).toEqual([
      "Form A",
      "Form B",
      "Form C",
      "Form D",
      "Form E",
      "Form F",
    ]);
  });

  it("classifies a form reachable both directly and indirectly as direct", () => {
    // X -> Y -> Z and also X -> Z
    const graph = new FormGraph(
      blueprintWith(
        ["X", "Y", "Z"],
        [
          ["X", "Y"],
          ["Y", "Z"],
          ["X", "Z"],
        ],
      ),
    );
    expect(names(graph.getDirectDependencies("Z")).sort()).toEqual(["X", "Y"]);
    expect(graph.getTransitiveDependencies("Z")).toEqual([]);
  });

  it("does not loop forever on a cycle in malformed data", () => {
    const graph = new FormGraph(
      blueprintWith(
        ["X", "Y"],
        [
          ["X", "Y"],
          ["Y", "X"],
        ],
      ),
    );
    expect(names(graph.getAllDependencies("X"))).toEqual(["Y"]);
    expect(names(graph.getTopologicalOrder())).toEqual(["X", "Y"]);
  });
});

function blueprintWith(ids: string[], edges: [string, string][]): Blueprint {
  return {
    id: "bp",
    tenantId: "t",
    name: "test",
    nodes: ids.map((id) => ({ id, name: id, formId: "f", inputMapping: {} })),
    edges: edges.map(([sourceId, targetId]) => ({ sourceId, targetId })),
    forms: [{ id: "f", name: "form", fields: [] }],
  };
}
