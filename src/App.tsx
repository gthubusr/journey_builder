import { useMemo, useState } from "react";
import { useBlueprintGraph } from "./api/useBlueprintGraph";
import { FormGraph } from "@/domain/graph/FormGraph";
import { prefillProviders } from "./prefill/providers";
import { usePrefillMappings } from "./prefill/usePrefillMappings";
import type { PrefillProviderContext } from "./prefill/types";
import { FormList } from "./components/FormList";
import { PrefillEditor } from "./components/PrefillEditor";
import { PrefillModal } from "./components/PrefillModal";
import { getConfigurableFields } from "./prefill/fieldUtils";

export default function App() {
  const state = useBlueprintGraph();
  const { getFieldMap, setMapping, clearMapping } = usePrefillMappings();

  const [selectedNodeId, setSelectedNodeId] = useState<string>();
  const [editingFieldId, setEditingFieldId] = useState<string>();

  const blueprint = state.status === "ready" ? state.blueprint : undefined;
  const graph = useMemo(
    () => (blueprint ? new FormGraph(blueprint) : undefined),
    [blueprint],
  );

  if (state.status === "loading") {
    return <main className="app app--message">Loading blueprint…</main>;
  }

  if (state.status === "error") {
    return (
      <main className="app app--message">
        <h1>Could not load blueprint</h1>
        <p>{state.error.message}</p>
      </main>
    );
  }

  const selectedNode = selectedNodeId ? graph!.getNode(selectedNodeId) : undefined;
  const selectedForm = selectedNode ? graph!.getForm(selectedNode.id) : undefined;

  const editingField =
    selectedForm && editingFieldId
      ? getConfigurableFields(selectedForm).find((f) => f.key === editingFieldId)
      : undefined;

  const modalContext: PrefillProviderContext | undefined =
    selectedNode && graph ? { graph, targetNode: selectedNode } : undefined;

  return (
    <main className="app">
      <header className="app__header">
        <h1>{graph!.blueprint.name}</h1>
      </header>

      <div className="app__body">
        <FormList
          nodes={graph!.nodes}
          selectedNodeId={selectedNodeId}
          onSelect={(id) => {
            setSelectedNodeId(id);
            setEditingFieldId(undefined);
          }}
        />

        <div className="app__detail">
          {selectedNode && selectedForm ? (
            <PrefillEditor
              node={selectedNode}
              form={selectedForm}
              fieldMap={getFieldMap(selectedNode.id)}
              onPickField={setEditingFieldId}
              onClearField={(fieldId) => clearMapping(selectedNode.id, fieldId)}
            />
          ) : (
            <p className="app__hint">Select a form to configure its prefill.</p>
          )}
        </div>
      </div>

      {selectedNode && editingField && modalContext && (
        <PrefillModal
          fieldTitle={editingField.title}
          providers={prefillProviders}
          context={modalContext}
          onClose={() => setEditingFieldId(undefined)}
          onSelect={(source) => {
            setMapping(selectedNode.id, editingField.key, source);
            setEditingFieldId(undefined);
          }}
        />
      )}
    </main>
  );
}
