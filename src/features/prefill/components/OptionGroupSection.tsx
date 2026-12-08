import { useId, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import type {
  PrefillOption,
  PrefillSource,
  ResolvedOptionGroup,
} from "@/features/prefill/types";
import { isSameOption } from "@/features/prefill/utils/optionGroups";
import styles from "./DataSourcePicker.module.css";

interface OptionGroupSectionProps {
  group: ResolvedOptionGroup;
  selected?: PrefillSource;
  /** While searching, every group is shown expanded. */
  forceExpanded: boolean;
  onPick: (group: ResolvedOptionGroup, option: PrefillOption) => void;
}

/** One collapsible group in the picker, e.g. "Form A" and its fields. */
export function OptionGroupSection({
  group,
  selected,
  forceExpanded,
  onPick,
}: OptionGroupSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const optionsId = useId();
  const expanded = forceExpanded || isExpanded;

  return (
    <div className={styles.group}>
      <button
        type="button"
        className={styles.groupToggle}
        aria-expanded={expanded}
        aria-controls={optionsId}
        // While searching every group is forced open, so toggling is ignored.
        onClick={() => !forceExpanded && setIsExpanded((value) => !value)}
      >
        <span className={styles.chevron} aria-hidden="true">
          {expanded ? "▾" : "▸"}
        </span>
        {group.label}
        {group.badge && <Badge>{group.badge}</Badge>}
      </button>

      {/* Kept mounted (hidden when collapsed) so aria-controls always points at it. */}
      <ul
        id={optionsId}
        className={styles.options}
        aria-label={group.label}
        hidden={!expanded}
      >
        {group.options.map((option) => (
          <li key={option.key}>
            <button
              type="button"
              className={styles.option}
              aria-pressed={isSameOption(selected, group, option)}
              onClick={() => onPick(group, option)}
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
