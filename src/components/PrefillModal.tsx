import { useMemo, useState } from "react";
import type { FormGraph } from "@/domain/graph/FormGraph";
import type { FormNode } from "@/domain/models/blueprint";
import { usePrefillOptions } from "@/features/prefill/hooks/usePrefillOptions";
import type {
  DataSource,
  PrefillOption,
  PrefillSource,
  ResolvedOptionGroup,
} from "@/features/prefill/types";

interface PrefillModalProps {
  /** Display name of the field being configured (e.g. "Email"). */
  fieldTitle: string;
  sources: readonly DataSource[];
  graph: FormGraph;
  targetNode: FormNode;
  onSelect: (source: PrefillSource) => void;
  onClose: () => void;
}

/**
 * Modal for choosing a prefill source for a single field. Aggregates option
 * groups from every active data source.
 */
export function PrefillModal({
  fieldTitle,
  sources,
  graph,
  targetNode,
  onSelect,
  onClose,
}: PrefillModalProps) {
  const [query, setQuery] = useState("");
  const { state } = usePrefillOptions(sources, graph, targetNode);

  const filtered = useMemo(() => {
    if (state.status !== "success") return [];
    const needle = query.trim().toLowerCase();
    const groups = state.data.groups;
    if (!needle) return groups;
    return groups
      .map((group) => ({
        ...group,
        options: group.options.filter(
          (option) =>
            option.label.toLowerCase().includes(needle) ||
            group.label.toLowerCase().includes(needle),
        ),
      }))
      .filter((group) => group.options.length > 0);
  }, [state, query]);

  function handleSelect(group: ResolvedOptionGroup, option: PrefillOption) {
    onSelect({
      sourceId: group.sourceId,
      optionKey: option.key,
      label: `${group.label}.${option.label}`,
    });
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Select data element to map ${fieldTitle}`}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal__header">
          <h2 className="modal__title">Select data element</h2>
          <button
            type="button"
            className="modal__close"
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <input
          type="search"
          className="modal__search"
          placeholder="Search fields"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
        />

        <div className="modal__groups">
          {state.status === "loading" && <p className="modal__empty">Loading…</p>}
          {state.status === "error" && (
            <p className="modal__empty">Could not load data elements.</p>
          )}
          {state.status === "success" && filtered.length === 0 && (
            <p className="modal__empty">No matching data elements.</p>
          )}
          {filtered.map((group) => (
            <fieldset key={`${group.sourceId}:${group.id}`} className="modal__group">
              <legend className="modal__group-label">
                {group.label}
                {group.badge && <span className="modal__badge">{group.badge}</span>}
              </legend>
              <ul className="modal__options">
                {group.options.map((option) => (
                  <li key={option.key}>
                    <button
                      type="button"
                      className="modal__option"
                      onClick={() => handleSelect(group, option)}
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            </fieldset>
          ))}
        </div>
      </div>
    </div>
  );
}
