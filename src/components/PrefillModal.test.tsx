import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PrefillModal } from "./PrefillModal";
import { getEnabledDataSources } from "@/features/prefill/dataSources/config";
import { sampleGraph, NODE_IDS } from "@/test/fixtures/blueprintGraph";

const targetNode = sampleGraph.getNode(NODE_IDS.FORM_D)!;

describe("PrefillModal", () => {
  it("renders option groups from all data sources", async () => {
    render(
      <PrefillModal
        fieldTitle="Email"
        sources={getEnabledDataSources()}
        graph={sampleGraph}
        targetNode={targetNode}
        onSelect={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(await screen.findByText("Form B")).toBeInTheDocument();
    expect(screen.getByText("Form A")).toBeInTheDocument();
    expect(screen.getByText("Action Properties")).toBeInTheDocument();
  });

  it("emits a composed PrefillSource when an option is chosen", async () => {
    const onSelect = vi.fn();
    render(
      <PrefillModal
        fieldTitle="Email"
        sources={getEnabledDataSources()}
        graph={sampleGraph}
        targetNode={targetNode}
        onSelect={onSelect}
        onClose={vi.fn()}
      />,
    );

    // Narrow to Form A's email option via search, then click it.
    await screen.findByText("Form A");
    await userEvent.type(screen.getByPlaceholderText("Search fields"), "email");
    const emailButtons = screen.getAllByRole("button", { name: "email" });
    await userEvent.click(emailButtons[emailButtons.length - 1]);

    expect(onSelect).toHaveBeenCalledTimes(1);
    const arg = onSelect.mock.calls[0][0];
    expect(arg.sourceId).toMatch(/dependencies$/);
    expect(arg.label).toMatch(/^Form [AB]\.email$/);
  });
});
