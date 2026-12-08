import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NetworkError } from "@/lib/http/errors";
import { JourneyBuilderPage } from "@/pages/JourneyBuilderPage";
import { blueprintService } from "@/services";
import { sampleBlueprint } from "@/test/fixtures/blueprintGraph";
import { renderWithDataSources } from "@/test/renderWithDataSources";

describe("JourneyBuilderPage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows an actionable error when the server is down, and recovers on retry", async () => {
    vi.spyOn(blueprintService, "getBlueprint")
      .mockRejectedValueOnce(new NetworkError("http://localhost:3000/api/v1/1/..."))
      .mockResolvedValueOnce(sampleBlueprint);

    renderWithDataSources(<JourneyBuilderPage />);

    expect(await screen.findByText("Could not reach the server")).toBeInTheDocument();
    expect(screen.getByText(/npm run server/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByRole("heading", { name: "Onboard Customer 0" }),
    ).toBeInTheDocument();
  });
});
