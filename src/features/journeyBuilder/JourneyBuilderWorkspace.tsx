import { useMemo, useState } from "react";
import type { FormGraph } from "@/domain/graph/FormGraph";
import { FormList } from "@/features/forms/components/FormList";
import { toFormListItems } from "@/features/forms/utils/toFormListItems";
import { DataSourcePickerModal } from "@/features/prefill/components/DataSourcePickerModal";
import { PrefillPanel } from "@/features/prefill/components/PrefillPanel";
import { usePrefillActions } from "@/features/prefill/state/PrefillMappingsContext";
import styles from "./JourneyBuilderWorkspace.module.css";

interface JourneyBuilderWorkspaceProps {
  graph: FormGraph;
}

/**
 * The screen layout: form list on the left, the selected form's prefill
 * panel on the right, and the picker modal when a field is being edited.
 *
 * Owns only UI state (which form / field is selected) and stores ids, not
 * objects, so it can never hold a stale copy of a node or field.
 */
export function JourneyBuilderWorkspace({ graph }: JourneyBuilderWorkspaceProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>();
  const [editingFieldKey, setEditingFieldKey] = useState<string>();
  const { setMapping } = usePrefillActions();

  const formListItems = useMemo(() => toFormListItems(graph), [graph]);

  const selectedNode = selectedNodeId ? graph.getNode(selectedNodeId) : undefined;
  const editingField = selectedNode
    ? graph
        .getForm(selectedNode.id)
        ?.fields.find((field) => field.key === editingFieldKey)
    : undefined;

  function selectForm(nodeId: string) {
    setSelectedNodeId(nodeId);
    setEditingFieldKey(undefined);
  }

  return (
    <main className={styles.workspace}>
      <header className={styles.header}>
        <h1 className={styles.title}>{graph.blueprint.name}</h1>
        {graph.blueprint.description && (
          <p className={styles.description}>{graph.blueprint.description}</p>
        )}
      </header>

      <div className={styles.body}>
        <FormList
          items={formListItems}
          selectedId={selectedNodeId}
          onSelect={selectForm}
        />

        {selectedNode ? (
          <PrefillPanel
            graph={graph}
            node={selectedNode}
            onEditField={setEditingFieldKey}
          />
        ) : (
          <p className={styles.hint}>Select a form to view and edit its prefill.</p>
        )}
      </div>

      {selectedNode && editingField && (
        <DataSourcePickerModal
          graph={graph}
          targetNode={selectedNode}
          targetField={editingField}
          onClose={() => setEditingFieldKey(undefined)}
          onSelect={(source) => {
            setMapping(selectedNode.id, editingField.key, source);
            setEditingFieldKey(undefined);
          }}
        />
      )}
    </main>
  );
}
