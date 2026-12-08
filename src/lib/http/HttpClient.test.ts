import { describe, expect, it, vi } from "vitest";
import {
  HttpError,
  InvalidResponseError,
  NetworkError,
  TimeoutError,
  isAbortError,
} from "@/lib/http/errors";
import { HttpClient } from "@/lib/http/HttpClient";

const BASE_URL = "http://api.test";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** A fetch that never resolves on its own; it only rejects when aborted. */
const hangingFetch: typeof fetch = (_input, init) =>
  new Promise((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () =>
      reject(new DOMException("The operation was aborted.", "AbortError")),
    );
  });

function createClient(fetchFn: typeof fetch, timeoutMs?: number) {
  return new HttpClient({ baseUrl: `${BASE_URL}/`, fetchFn, timeoutMs });
}

describe("HttpClient", () => {
  it("GETs base URL + path + query and returns the parsed JSON", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }));

    const result = await createClient(fetchFn).get("/items", {
      query: { page: 2, filter: undefined },
    });

    expect(result).toEqual({ ok: true });
    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe(`${BASE_URL}/items?page=2`);
    expect(init?.method).toBe("GET");
    expect(init?.headers).toMatchObject({ Accept: "application/json" });
  });

  it("POSTs a JSON-encoded body with a Content-Type header", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ id: 1 }, 201));

    await createClient(fetchFn).post("/items", { name: "Form A" });

    const [, init] = fetchFn.mock.calls[0]!;
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe(JSON.stringify({ name: "Form A" }));
    expect(init?.headers).toMatchObject({ "Content-Type": "application/json" });
  });

  it("throws HttpError with the status for non-2xx responses", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ error: "nope" }, 404));

    const error = await createClient(fetchFn)
      .get("/missing")
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(404);
    expect((error as HttpError).responseBody).toContain("nope");
  });

  it("throws NetworkError when the server cannot be reached", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(createClient(fetchFn).get("/items")).rejects.toBeInstanceOf(
      NetworkError,
    );
  });

  it("throws InvalidResponseError when a 2xx body is not JSON", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response("<html>"));

    await expect(createClient(fetchFn).get("/items")).rejects.toBeInstanceOf(
      InvalidResponseError,
    );
  });

  it("throws TimeoutError when the request takes longer than the timeout", async () => {
    await expect(createClient(hangingFetch, 10).get("/slow")).rejects.toBeInstanceOf(
      TimeoutError,
    );
  });

  it("reports a timeout while the body is still downloading as TimeoutError", async () => {
    // Headers arrive at once, but the body never finishes until aborted.
    const stallingBodyFetch: typeof fetch = async (_input, init) =>
      new Response(
        new ReadableStream({
          start(controller) {
            init?.signal?.addEventListener("abort", () =>
              controller.error(new DOMException("aborted", "AbortError")),
            );
          },
        }),
      );

    await expect(
      createClient(stallingBodyFetch, 10).get("/slow-body"),
    ).rejects.toBeInstanceOf(TimeoutError);
  });

  it("passes a caller's cancellation through as an AbortError, not a failure", async () => {
    const controller = new AbortController();
    const request = createClient(hangingFetch).get("/slow", {
      signal: controller.signal,
    });

    controller.abort();

    const error = await request.catch((e: unknown) => e);
    expect(isAbortError(error)).toBe(true);
    expect(error).not.toBeInstanceOf(NetworkError);
  });
});
