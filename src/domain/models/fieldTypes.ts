import type { ValueOf } from "@/lib/types/valueOf";

/** Avantos widget types seen in the blueprint's form schemas. */
export const AvantosFieldType = {
  Button: "button",
  CheckboxGroup: "checkbox-group",
  ObjectEnum: "object-enum",
  ShortText: "short-text",
  MultiLineText: "multi-line-text",
  MultiSelect: "multi-select",
} as const;
export type KnownAvantosFieldType = ValueOf<typeof AvantosFieldType>;

/**
 * Open union: known types autocomplete in the editor, but a new widget type
 * from the server is still accepted instead of failing validation.
 * (`string & {}` stops TypeScript collapsing the union to plain `string`.)
 */
export type AvantosFieldTypeName = KnownAvantosFieldType | (string & {});

/** JSON Schema data types (the `type` keyword of a field schema). */
export const JsonDataType = {
  String: "string",
  Number: "number",
  Integer: "integer",
  Boolean: "boolean",
  Array: "array",
  Object: "object",
} as const;
export type KnownJsonDataType = ValueOf<typeof JsonDataType>;
export type JsonDataTypeName = KnownJsonDataType | (string & {});
