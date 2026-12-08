import { z } from "zod";

/**
 * Runtime schema for the `action-blueprint-graph-get` response (graph.json).
 *
 * "DTO" = Data Transfer Object: the shape on the wire, snake_case and all.
 * Only the fields the app uses are declared; Zod drops the rest. Defaults make
 * the parser tolerant of optional arrays/objects the server may omit.
 */

const fieldSchemaPropertyDto = z.object({
  avantos_type: z.string(),
  type: z.string(),
  title: z.string().optional(),
  format: z.string().optional(),
});

const uiSchemaElementDto = z.object({
  type: z.string().optional(),
  /** JSON pointer to the field, e.g. "#/properties/email". */
  scope: z.string().optional(),
  label: z.string().optional(),
});

const formDto = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  field_schema: z.object({
    properties: z.record(z.string(), fieldSchemaPropertyDto).default({}),
    required: z.array(z.string()).default([]),
  }),
  ui_schema: z.object({ elements: z.array(uiSchemaElementDto).default([]) }).optional(),
});

const nodeDto = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({
    component_id: z.string(),
    name: z.string(),
    /** Node ids this node depends on. Redundant with `edges`. */
    prerequisites: z.array(z.string()).default([]),
    input_mapping: z.record(z.string(), z.unknown()).default({}),
  }),
});

const edgeDto = z.object({
  source: z.string(),
  target: z.string(),
});

export const blueprintGraphDtoSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  nodes: z.array(nodeDto),
  edges: z.array(edgeDto).default([]),
  forms: z.array(formDto),
});

export type BlueprintGraphDto = z.infer<typeof blueprintGraphDtoSchema>;
export type FormDto = z.infer<typeof formDto>;
export type NodeDto = z.infer<typeof nodeDto>;
