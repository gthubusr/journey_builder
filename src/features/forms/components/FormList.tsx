import { FormListItem } from "@/features/forms/components/FormListItem";
import type { FormListItemData } from "@/features/forms/utils/toFormListItems";
import styles from "./FormList.module.css";

interface FormListProps {
  items: readonly FormListItemData[];
  selectedId?: string;
  onSelect: (nodeId: string) => void;
}

/** The blueprint's forms. Purely presentational: data in, events out. */
export function FormList({ items, selectedId, onSelect }: FormListProps) {
  return (
    <nav aria-label="Forms">
      <h2 className={styles.heading}>Forms</h2>
      <ul className={styles.items}>
        {items.map((item) => (
          <li key={item.id}>
            <FormListItem
              item={item}
              selected={item.id === selectedId}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
