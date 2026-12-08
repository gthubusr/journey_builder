import type { BlueprintGraph } from "@/api/types";
import graphJson from "../../../mock-server/graph.json";

/**
 * The exact payload the mock server returns, so tests cannot drift from the
 * real data (the starter's hand-written copy had already lost a field).
 */
export const sampleGraph = graphJson as BlueprintGraph;

function nodeIdByName(name: string): string {
  const node = sampleGraph.nodes.find((candidate) => candidate.data.name === name);
  if (!node) throw new Error(`Fixture has no node named "${name}"`);
  return node.id;
}

/**
 * DAG in graph.json:  A -> B -> D -> F
 *                     A -> C -> E -> F
 */
export const NODE_IDS = {
  FORM_A: nodeIdByName("Form A"),
  FORM_B: nodeIdByName("Form B"),
  FORM_C: nodeIdByName("Form C"),
  FORM_D: nodeIdByName("Form D"),
  FORM_E: nodeIdByName("Form E"),
  FORM_F: nodeIdByName("Form F"),
};
