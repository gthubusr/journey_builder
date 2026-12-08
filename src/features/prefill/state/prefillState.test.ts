import { describe, expect, it } from "vitest";
import {
  fromInputMapping,
  mappingsFromGraph,
  toInputMapping,
} from "@/features/prefill/state/inputMapping";
import { prefillReducer } from "@/features/prefill/state/prefillReducer";
import type { PrefillMappings, PrefillSource } from "@/features/prefill/types";
import { sampleGraph } from "@/test/fixtures/blueprintGraph";

const formAEmail: PrefillSource = {
  sourceId: "transitive-dependencies",
  optionKey: "node-a.email",
  label: "Form A.email",
};

describe("prefillReducer", () => {
  it("sets a mapping without touching other nodes or the previous state", () => {
    const before: PrefillMappings = { "node-x": {} };

    const after = prefillReducer(before, {
      type: "mapping/set",
      nodeId: "node-d",
      fieldKey: "email",
      source: formAEmail,
    });

    expect(after["node-d"]?.email).toEqual(formAEmail);
    expect(after["node-x"]).toBe(before["node-x"]);
    expect(before).toEqual({ "node-x": {} }); // not mutated
  });

  it("clears only the given field", () => {
    const before: PrefillMappings = { "node-d": { email: formAEmail, name: formAEmail } };

    const after = prefillReducer(before, {
      type: "mapping/cleared",
      nodeId: "node-d",
      fieldKey: "email",
    });

    expect(after["node-d"]).toEqual({ name: formAEmail });
  });

  it("returns the same state object when clearing something that is not set", () => {
    const before: PrefillMappings = { "node-d": {} };
    const after = prefillReducer(before, {
      type: "mapping/cleared",
      nodeId: "node-d",
      fieldKey: "email",
    });
    expect(after).toBe(before);
  });
});

describe("input_mapping conversion", () => {
  it("round-trips our mappings through the stored format", () => {
    const stored = toInputMapping({ email: formAEmail });
    expect(stored).toEqual({
      email: {
        source_id: "transitive-dependencies",
        option_key: "node-a.email",
        label: "Form A.email",
      },
    });
    expect(fromInputMapping(stored)).toEqual({ email: formAEmail });
  });

  it("ignores entries it does not understand", () => {
    expect(fromInputMapping({ email: "garbage", name: { source_id: 1 } })).toEqual({});
  });

  it("hydrates every node of the sample blueprint (all empty in graph.json)", () => {
    const mappings = mappingsFromGraph(sampleGraph);
    expect(Object.keys(mappings)).toHaveLength(6);
    expect(Object.values(mappings).every((m) => Object.keys(m).length === 0)).toBe(true);
  });
});
