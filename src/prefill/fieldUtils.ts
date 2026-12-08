import { AvantosFieldType } from "@/domain/models/fieldTypes";
import type { FormDefinition, FormField } from "@/domain/models/blueprint";

/** Avantos types that are actions/widgets rather than data we prefill. */
const NON_DATA_TYPES: ReadonlySet<string> = new Set([AvantosFieldType.Button]);

/** The fields of a form that can be prefilled (or used as a prefill source). */
export function getConfigurableFields(form: FormDefinition): FormField[] {
  return form.fields.filter((field) => !NON_DATA_TYPES.has(field.avantosType));
}
