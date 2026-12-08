import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "@/components/ErrorBoundary";

function Broken(): never {
  throw new Error("render exploded");
}

describe("ErrorBoundary", () => {
  it("shows a fallback instead of a blank page when a child throws", () => {
    // React logs caught render errors; keep the test output clean.
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("render exploded");
    vi.restoreAllMocks();
  });
});
