import { describe, expect, it } from "vitest";
import { DataSourceId } from "@/features/prefill/constants";
import {
  DEFAULT_DATA_SOURCE_IDS,
  getEnabledDataSources,
} from "@/features/prefill/dataSources/config";
import { DataSourceRegistry } from "@/features/prefill/dataSources/DataSourceRegistry";
import {
  directDependencySource,
  transitiveDependencySource,
} from "@/features/prefill/dataSources/formDependencySources";
import { createGlobalDataSource } from "@/features/prefill/dataSources/globalDataSource";
import type { DataSource, DataSourceContext } from "@/features/prefill/types";
import { loadOptionGroups } from "@/features/prefill/utils/loadOptionGroups";
import { GlobalDataService } from "@/services/GlobalDataService";
import { NODE_IDS, sampleGraph } from "@/test/fixtures/blueprintGraph";

function contextFor(nodeId: string): DataSourceContext {
  return { graph: sampleGraph, targetNode: sampleGraph.getNode(nodeId)! };
}

const formD = contextFor(NODE_IDS.FORM_D);

describe("form dependency data sources (target: Form D)", () => {
  it("direct source offers only Form B, badged 'direct'", async () => {
    const groups = await directDependencySource.getOptionGroups(formD);
    expect(groups.map((g) => [g.label, g.badge])).toEqual([["Form B", "direct"]]);
  });

  it("transitive source offers only Form A, badged 'transitive'", async () => {
    const groups = await transitiveDependencySource.getOptionGroups(formD);
    expect(groups.map((g) => [g.label, g.badge])).toEqual([["Form A", "transitive"]]);
  });

  it("offers data fields but not buttons, with keys encoding node and field", async () => {
    const [formB] = await directDependencySource.getOptionGroups(formD);
    const labels = formB!.options.map((option) => option.label);

    expect(labels).toContain("email");
    expect(labels).not.toContain("button");
    expect(formB!.options.find((o) => o.label === "email")?.key).toBe(
      `${NODE_IDS.FORM_B}.email`,
    );
  });

  it("a root form has nothing upstream", async () => {
    const formA = contextFor(NODE_IDS.FORM_A);
    expect(await directDependencySource.getOptionGroups(formA)).toEqual([]);
    expect(await transitiveDependencySource.getOptionGroups(formA)).toEqual([]);
  });
});

describe("global data source", () => {
  it("offers global property groups for any form", async () => {
    const source = createGlobalDataSource(new GlobalDataService());
    const groups = await source.getOptionGroups(contextFor(NODE_IDS.FORM_A));
    expect(groups.map((g) => g.label)).toEqual([
      "Action Properties",
      "Client Organization Properties",
    ]);
  });
});

describe("DataSourceRegistry", () => {
  it("resolves sources in the order requested", () => {
    const registry = new DataSourceRegistry()
      .register(directDependencySource)
      .register(transitiveDependencySource);

    expect(
      registry
        .resolve([DataSourceId.TransitiveDependencies, DataSourceId.DirectDependencies])
        .map((source) => source.id),
    ).toEqual([DataSourceId.TransitiveDependencies, DataSourceId.DirectDependencies]);
  });

  it("rejects duplicate registrations, unknown ids and repeated ids", () => {
    const registry = new DataSourceRegistry().register(directDependencySource);
    expect(() => registry.register(directDependencySource)).toThrow(/already registered/);
    expect(() => registry.resolve(["nope"])).toThrow(/Unknown data source "nope"/);
    expect(() =>
      registry.resolve([
        DataSourceId.DirectDependencies,
        DataSourceId.DirectDependencies,
      ]),
    ).toThrow(/listed more than once/);
  });

  it("enables every built-in source by default", () => {
    expect(getEnabledDataSources().map((source) => source.id)).toEqual(
      DEFAULT_DATA_SOURCE_IDS,
    );
  });
});

describe("loadOptionGroups", () => {
  it("combines any chosen subset of sources, tagging each group with its source", async () => {
    const { groups } = await loadOptionGroups(
      getEnabledDataSources([DataSourceId.GlobalData, DataSourceId.DirectDependencies]),
      formD,
    );
    expect(groups.map((g) => `${g.sourceId}:${g.label}`)).toEqual([
      "global-data:Action Properties",
      "global-data:Client Organization Properties",
      "direct-dependencies:Form B",
    ]);
  });

  it("keeps working sources when one source fails", async () => {
    const broken: DataSource = {
      id: "broken",
      label: "Broken",
      getOptionGroups: () => Promise.reject(new Error("boom")),
    };

    const result = await loadOptionGroups([broken, directDependencySource], formD);

    expect(result.groups.map((g) => g.label)).toEqual(["Form B"]);
    expect(result.failedSources).toEqual([
      { sourceId: "broken", sourceLabel: "Broken", error: new Error("boom") },
    ]);
  });
});
