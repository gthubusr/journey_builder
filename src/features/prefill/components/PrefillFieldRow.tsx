import type { FormField } from "@/domain/models/blueprint";
import type { PrefillSource } from "@/features/prefill/types";
import styles from "./PrefillPanel.module.css";

interface PrefillFieldRowProps {
  field: FormField;
  /** The configured source, or undefined when the field has no prefill. */
  source?: PrefillSource;
  /** Opens the data source picker for this field. */
  onEdit: () => void;
  /** Removes this field's prefill. */
  onClear: () => void;
}

/** The field key, with its title and "required" as secondary text. */
function FieldName({ field }: { field: FormField }) {
  return (
    <span className={styles.fieldName}>
      {field.key}
      <span className={styles.fieldMeta}>
        {field.title}
        {field.required && " · required"}
      </span>
    </span>
  );
}

/**
 * One field of the prefill panel, in one of two states:
 * - configured: "email: Form A.email" plus an X button that clears it
 * - empty: the whole row is a button that opens the picker
 */
export function PrefillFieldRow({
  field,
  source,
  onEdit,
  onClear,
}: PrefillFieldRowProps) {
  if (source) {
    return (
      <li className={`${styles.row} ${styles.configured}`}>
        <div className={styles.main}>
          <FieldName field={field} />
          <span className={styles.value}>{source.label}</span>
        </div>
        <button
          type="button"
          className={styles.clear}
          aria-label={`Clear prefill for ${field.key}`}
          onClick={onClear}
        >
          ×
        </button>
      </li>
    );
  }

  return (
    <li className={styles.row}>
      <button type="button" className={styles.main} onClick={onEdit}>
        <FieldName field={field} />
        <span className={styles.placeholder}>No prefill. Click to choose a source</span>
      </button>
    </li>
  );
}
