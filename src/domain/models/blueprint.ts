import type { AvantosFieldTypeName } from "@/domain/models/fieldTypes";

/**
 * The app's own model of a blueprint. Components and domain logic use these
 * types, never the raw API response (see api/dto). If the API's shape
 * changes, only the mapper changes.
 */

/** One input on a form, e.g. "email". */
export interface FormField {
  /** Property name in the form's JSON schema; unique within a form. */
  key: string;
  /** Human-readable label. */
  title: string;
  /** Widget type, e.g. "short-text", "checkbox-group", "button". */
  avantosType: AvantosFieldTypeName;
  /** JSON Schema data type, e.g. "string", "array", "object". */
  dataType: string;
  required: boolean;
}

/** A reusable form definition. Several nodes may use the same definition. */
export interface FormDefinition {
  id: string;
  name: string;
  description?: string;
  fields: FormField[];
}

/** A node in the blueprint DAG: one use of a form in the journey. */
export interface FormNode {
  /** Node id, e.g. "form-0f58384c-…". */
  id: string;
  /** Display name, e.g. "Form D". */
  name: string;
  /** Which FormDefinition this node renders. */
  formId: string;
  /** Prefill configuration as stored by the server (format owned by prefill/). */
  inputMapping: Readonly<Record<string, unknown>>;
}

/** `source` must be completed before `target`: target depends on source. */
export interface GraphEdge {
  sourceId: string;
  targetId: string;
}

export interface Blueprint {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  nodes: FormNode[];
  edges: GraphEdge[];
  forms: FormDefinition[];
}
