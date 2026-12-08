import { useId, useMemo } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import type { FormGraph } from "@/domain/graph/FormGraph";
import type { FormNode } from "@/domain/models/blueprint";
import { PrefillFieldRow } from "@/features/prefill/components/PrefillFieldRow";
import {
  useFieldMappings,
  usePrefillActions,
} from "@/features/prefill/state/PrefillMappingsContext";
import { getPrefillableFields } from "@/features/prefill/utils/prefillableFields";
import styles from "./PrefillPanel.module.css";

interface PrefillPanelProps {
  graph: FormGraph;
  node: FormNode;
  /** Called with a field key when an unconfigured field is clicked. */
  onEditField: (fieldKey: string) => void;
}

/**
 * The prefill configuration of one form: every data field and its source.
 * Reads and clears mappings through context, so its parent only has to
 * handle "open the picker".
 */
export function PrefillPanel({ graph, node, onEditField }: PrefillPanelProps) {
  const headingId = useId();
  const form = graph.getForm(node.id);
  const fieldMappings = useFieldMappings(node.id);
  const { clearMapping } = usePrefillActions();

  const fields = useMemo(() => (form ? getPrefillableFields(form) : []), [form]);
  const configuredCount = fields.filter((field) => fieldMappings[field.key]).length;

  return (
    <section className={styles.panel} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        {node.name}
      </h2>
      <p className={styles.subtitle}>
        Prefill · {configuredCount} of {fields.length} fields configured
      </p>

      {fields.length === 0 ? (
        <EmptyState>This form has no fields that can be prefilled.</EmptyState>
      ) : (
        <ul className={styles.fields}>
          {fields.map((field) => (
            <PrefillFieldRow
              key={field.key}
              field={field}
              source={fieldMappings[field.key]}
              onEdit={() => onEditField(field.key)}
              onClear={() => clearMapping(node.id, field.key)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
