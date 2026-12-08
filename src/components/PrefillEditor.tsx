import type { FormDefinition, FormNode } from "@/domain/models/blueprint";
import { getConfigurableFields } from "../prefill/fieldUtils";
import type { FieldPrefillMap } from "../prefill/types";
import { PrefillField } from "./PrefillField";

interface PrefillEditorProps {
  node: FormNode;
  form: FormDefinition;
  fieldMap: FieldPrefillMap;
  onPickField: (fieldId: string) => void;
  onClearField: (fieldId: string) => void;
}

/** Lists a form's fields and their current prefill configuration. */
export function PrefillEditor({
  node,
  form,
  fieldMap,
  onPickField,
  onClearField,
}: PrefillEditorProps) {
  const fields = getConfigurableFields(form);

  return (
    <section className="prefill-editor" aria-label={`Prefill for ${node.name}`}>
      <h2 className="prefill-editor__title">{node.name}</h2>
      <p className="prefill-editor__subtitle">Prefill</p>
      <ul className="prefill-editor__fields">
        {fields.map((field) => (
          <PrefillField
            key={field.key}
            field={field}
            source={fieldMap[field.key]}
            onOpen={() => onPickField(field.key)}
            onClear={() => onClearField(field.key)}
          />
        ))}
      </ul>
    </section>
  );
}
