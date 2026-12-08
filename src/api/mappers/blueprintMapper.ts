import type { BlueprintGraphDto, FormDto, NodeDto } from "@/api/dto/blueprintGraph.dto";
import type {
  Blueprint,
  FormDefinition,
  FormField,
  FormNode,
  GraphEdge,
} from "@/domain/models/blueprint";

/**
 * Converts the validated API response into domain models:
 * snake_case -> camelCase, ids renamed for clarity, and two redundant
 * representations of the DAG merged into one list of edges.
 */
export function toBlueprint(dto: BlueprintGraphDto): Blueprint {
  return {
    id: dto.id,
    tenantId: dto.tenant_id,
    name: dto.name,
    description: dto.description,
    nodes: dto.nodes.map(toFormNode),
    edges: mergeEdges(dto),
    forms: dto.forms.map(toFormDefinition),
  };
}

function toFormNode(dto: NodeDto): FormNode {
  return {
    id: dto.id,
    name: dto.data.name,
    formId: dto.data.component_id,
    inputMapping: dto.data.input_mapping,
  };
}

function toFormDefinition(dto: FormDto): FormDefinition {
  const required = new Set(dto.field_schema.required);
  const uiLabels = getUiLabels(dto);

  const fields = Object.entries(dto.field_schema.properties).map(
    ([key, property]): FormField => ({
      key,
      // Some fields have no schema title; the ui_schema label is the next best.
      title: property.title ?? uiLabels.get(key) ?? key,
      avantosType: property.avantos_type,
      dataType: property.type,
      format: property.format,
      required: required.has(key),
    }),
  );

  return { id: dto.id, name: dto.name, description: dto.description, fields };
}

/** ui_schema maps "#/properties/<key>" to a label. */
function getUiLabels(dto: FormDto): Map<string, string> {
  const labels = new Map<string, string>();
  for (const element of dto.ui_schema?.elements ?? []) {
    const key = element.scope?.split("/").pop();
    if (key && element.label) labels.set(key, element.label);
  }
  return labels;
}

/**
 * The API describes dependencies twice: a global `edges` list and per-node
 * `prerequisites`. Both are merged (de-duplicated) so the domain has a
 * single source of truth and tolerates either one being incomplete.
 */
function mergeEdges(dto: BlueprintGraphDto): GraphEdge[] {
  const edges = new Map<string, GraphEdge>();
  const add = (sourceId: string, targetId: string) =>
    edges.set(`${sourceId}->${targetId}`, { sourceId, targetId });

  for (const edge of dto.edges) add(edge.source, edge.target);
  for (const node of dto.nodes) {
    for (const prerequisiteId of node.data.prerequisites) add(prerequisiteId, node.id);
  }
  return [...edges.values()];
}
