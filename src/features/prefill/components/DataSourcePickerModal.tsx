import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Modal } from "@/components/ui/Modal";
import { SearchInput } from "@/components/ui/SearchInput";
import type { FormGraph } from "@/domain/graph/FormGraph";
import type { FormField, FormNode } from "@/domain/models/blueprint";
import { OptionGroupSection } from "@/features/prefill/components/OptionGroupSection";
import { usePrefillOptions } from "@/features/prefill/hooks/usePrefillOptions";
import type { PrefillSource } from "@/features/prefill/types";
import {
  filterOptionGroups,
  groupBySource,
  toPrefillSource,
} from "@/features/prefill/utils/optionGroups";
import styles from "./DataSourcePicker.module.css";

interface DataSourcePickerModalProps {
  graph: FormGraph;
  /** The form being configured. */
  targetNode: FormNode;
  /** The field being configured. */
  targetField: FormField;
  onSelect: (source: PrefillSource) => void;
  onClose: () => void;
}

/**
 * "Select data element to map": lists every option from every active data
 * source, grouped by source, searchable. Picking an option highlights it;
 * "Select" confirms.
 *
 * It never names a specific data source: whatever the active sources return
 * is rendered, so adding a source needs no change here.
 */
export function DataSourcePickerModal({
  graph,
  targetNode,
  targetField,
  onSelect,
  onClose,
}: DataSourcePickerModalProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<PrefillSource>();
  const searchRef = useRef<HTMLInputElement>(null);
  const { state, retry } = usePrefillOptions(graph, targetNode);

  const sections = useMemo(
    () =>
      state.status === "success"
        ? groupBySource(filterOptionGroups(state.data.groups, query))
        : [],
    [state, query],
  );

  const footer = (
    <>
      <span className={styles.selection} aria-live="polite">
        {selected ? (
          <>
            Selected: <strong>{selected.label}</strong>
          </>
        ) : (
          "Nothing selected"
        )}
      </span>
      <Button onClick={onClose}>Cancel</Button>
      <Button
        variant="primary"
        disabled={!selected}
        onClick={() => selected && onSelect(selected)}
      >
        Select
      </Button>
    </>
  );

  return (
    <Modal
      title="Select data element to map"
      description={
        <>
          Prefill <strong>{targetField.key}</strong> on {targetNode.name}
        </>
      }
      onClose={onClose}
      footer={footer}
      initialFocusRef={searchRef}
    >
      <div className={styles.search}>
        <SearchInput
          ref={searchRef}
          label="Search data elements"
          value={query}
          onChange={setQuery}
        />
      </div>

      {state.status === "loading" && <LoadingState label="Loading data elements…" />}
      {state.status === "error" && <ErrorState error={state.error} onRetry={retry} />}

      {state.status === "success" && (
        <>
          {state.data.failedSources.length > 0 && (
            <p className={styles.warning} role="alert">
              Some data could not be loaded:{" "}
              {state.data.failedSources.map((failed) => failed.sourceLabel).join(", ")}
            </p>
          )}

          {sections.length === 0 && (
            <EmptyState>
              {query
                ? "No data elements match your search."
                : "No data elements available."}
            </EmptyState>
          )}

          {sections.map((section) => (
            <section key={section.sourceId} className={styles.section}>
              <h3 className={styles.sectionTitle}>{section.sourceLabel}</h3>
              {section.groups.map((group) => (
                <OptionGroupSection
                  key={group.id}
                  group={group}
                  selected={selected}
                  forceExpanded={query.trim().length > 0}
                  onPick={(pickedGroup, option) =>
                    setSelected(toPrefillSource(pickedGroup, option))
                  }
                />
              ))}
            </section>
          ))}
        </>
      )}
    </Modal>
  );
}
