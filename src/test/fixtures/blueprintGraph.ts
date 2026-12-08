import { blueprintGraphDtoSchema } from "@/api/dto/blueprintGraph.dto";
import { toBlueprint } from "@/api/mappers/blueprintMapper";
import { FormGraph } from "@/domain/graph/FormGraph";
import graphJson from "../../../mock-server/graph.json";

/**
 * The exact payload the mock server returns, run through the same
 * validation + mapping as the app, so tests cannot drift from real data.
 */
export const sampleGraphJson: unknown = graphJson;
export const sampleBlueprint = toBlueprint(blueprintGraphDtoSchema.parse(graphJson));
export const sampleGraph = new FormGraph(sampleBlueprint);

function nodeIdByName(name: string): string {
  const node = sampleBlueprint.nodes.find((candidate) => candidate.name === name);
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
