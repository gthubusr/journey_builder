import { describe, expect, it, vi } from "vitest";
import { InvalidResponseError } from "@/lib/http/errors";
import type { HttpClient } from "@/lib/http/HttpClient";
import { BlueprintService } from "@/services/BlueprintService";
import { NODE_IDS, sampleGraphJson } from "@/test/fixtures/blueprintGraph";

/** A stand-in HttpClient whose GET resolves to `body`. */
function fakeHttp(body: unknown) {
  const get = vi.fn().mockResolvedValue(body);
  const http = { get, buildUrl: (path: string) => `http://test${path}` };
  return { http: http as unknown as HttpClient, get };
}

const ref = { tenantId: "1", blueprintId: "bp 1" };

describe("BlueprintService.getBlueprint", () => {
  it("calls the graph endpoint with encoded path params", async () => {
    const { http, get } = fakeHttp(sampleGraphJson);

    await new BlueprintService(http).getBlueprint(ref);

    expect(get).toHaveBeenCalledWith("/api/v1/1/actions/blueprints/bp%201/graph", {
      signal: undefined,
    });
  });

  it("maps graph.json into domain models", async () => {
    const { http } = fakeHttp(sampleGraphJson);

    const blueprint = await new BlueprintService(http).getBlueprint(ref);

    const formD = blueprint.nodes.find((node) => node.id === NODE_IDS.FORM_D);
    expect(formD).toMatchObject({ name: "Form D", inputMapping: {} });
    expect(blueprint.edges).toContainEqual({
      sourceId: NODE_IDS.FORM_B,
      targetId: NODE_IDS.FORM_D,
    });

    const fields = blueprint.forms[0]!.fields;
    // Title falls back to the ui_schema label when the schema has none.
    expect(fields.find((f) => f.key === "dynamic_checkbox_group")?.title).toBe(
      "Dynamic Checkbox Group",
    );
    expect(fields.find((f) => f.key === "email")).toMatchObject({
      avantosType: "short-text",
      dataType: "string",
      required: true,
    });
  });

  it("rejects a response that does not match the expected shape", async () => {
    const { http } = fakeHttp({ id: "bp", nodes: "not-an-array" });

    await expect(new BlueprintService(http).getBlueprint(ref)).rejects.toBeInstanceOf(
      InvalidResponseError,
    );
  });
});
