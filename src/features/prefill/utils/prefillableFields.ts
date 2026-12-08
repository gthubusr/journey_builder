import type { FormDefinition, FormField } from "@/domain/models/blueprint";
import { AvantosFieldType } from "@/domain/models/fieldTypes";

/** Widget types that are actions rather than data, so never prefilled. */
const NON_DATA_FIELD_TYPES: ReadonlySet<string> = new Set([AvantosFieldType.Button]);

/** True if the field holds data (can be prefilled, or be a prefill source). */
export function isPrefillableField(field: FormField): boolean {
  return !NON_DATA_FIELD_TYPES.has(field.avantosType);
}

/** The fields of a form that can be prefilled or used as a prefill source. */
export function getPrefillableFields(form: FormDefinition): FormField[] {
  return form.fields.filter(isPrefillableField);
}
