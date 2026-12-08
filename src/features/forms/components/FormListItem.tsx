import type { FormListItemData } from "@/features/forms/utils/toFormListItems";
import styles from "./FormList.module.css";

interface FormListItemProps {
  item: FormListItemData;
  selected: boolean;
  onSelect: (nodeId: string) => void;
}

export function FormListItem({ item, selected, onSelect }: FormListItemProps) {
  return (
    <button
      type="button"
      className={selected ? `${styles.item} ${styles.selected}` : styles.item}
      aria-current={selected ? "true" : undefined}
      onClick={() => onSelect(item.id)}
    >
      <span className={styles.name}>{item.name}</span>
      <span className={styles.meta}>
        {item.dependsOn.length > 0
          ? `Depends on ${item.dependsOn.join(", ")}`
          : "No dependencies"}
      </span>
    </button>
  );
}
