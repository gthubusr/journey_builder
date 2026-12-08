import {
  ApiError,
  HttpError,
  InvalidResponseError,
  NetworkError,
  TimeoutError,
} from "@/lib/http/errors";
import {
  HttpMethod,
  type HttpClientConfig,
  type QueryParams,
  type RequestOptions,
} from "@/lib/http/types";

const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * The single gateway for HTTP in the app. Services call `get` / `post` / …;
 * nothing else calls `fetch` directly.
 *
 * Centralising this gives one place for: base URL, default headers, JSON
 * encoding/decoding, timeouts, cancellation, and turning every failure into
 * a typed `ApiError` (see errors.ts).
 *
 * Responses are returned as `unknown` by default: the caller (a service)
 * is expected to validate the shape before trusting it.
 */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Readonly<Record<string, string>>;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor(config: HttpClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.defaultHeaders = { Accept: "application/json", ...config.defaultHeaders };
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    // Wrapped so `fetch` is always called with the right `this` (window).
    this.fetchFn = config.fetchFn ?? ((input, init) => globalThis.fetch(input, init));
  }

  get<T = unknown>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(HttpMethod.Get, path, undefined, options);
  }

  post<T = unknown>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(HttpMethod.Post, path, body, options);
  }

  put<T = unknown>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(HttpMethod.Put, path, body, options);
  }

  patch<T = unknown>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(HttpMethod.Patch, path, body, options);
  }

  delete<T = unknown>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(HttpMethod.Delete, path, undefined, options);
  }

  /** Absolute URL for a path, e.g. "/api/v1/x" -> "http://host/api/v1/x". */
  buildUrl(path: string, query?: QueryParams): string {
    const url = new URL(`${this.baseUrl}/${path.replace(/^\/+/, "")}`);
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
    return url.toString();
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    body: unknown,
    options: RequestOptions = {},
  ): Promise<T> {
    const url = this.buildUrl(path, options.query);
    const timeoutMs = options.timeoutMs ?? this.timeoutMs;
    const requestSignal = createRequestSignal(options.signal, timeoutMs);

    const headers: Record<string, string> = {
      ...this.defaultHeaders,
      ...options.headers,
    };
    if (body !== undefined) headers["Content-Type"] = "application/json";

    try {
      const response = await this.fetchFn(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: requestSignal.signal,
      });
      // Reading the body is inside the same try: a timeout or dropped
      // connection while downloading it must be reported the same way.
      return await parseResponse<T>(response, url);
    } catch (cause) {
      if (cause instanceof ApiError) throw cause; // already classified
      if (requestSignal.didTimeOut()) throw new TimeoutError(url, timeoutMs);
      // The caller cancelled on purpose: pass the AbortError through untouched.
      if (options.signal?.aborted) throw cause;
      throw new NetworkError(url, { cause });
    } finally {
      requestSignal.dispose();
    }
  }
}

async function parseResponse<T>(response: Response, url: string): Promise<T> {
  const text = await response.text();

  if (!response.ok) {
    throw new HttpError(url, response.status, response.statusText, text);
  }

  // 204 No Content and other empty bodies.
  if (text.length === 0) return undefined as T;

  try {
    return JSON.parse(text) as T;
  } catch (cause) {
    throw new InvalidResponseError(`Response from ${url} is not valid JSON`, url, {
      cause,
    });
  }
}

/**
 * One AbortSignal that fires when EITHER the caller cancels OR the timeout
 * elapses. `didTimeOut` lets us tell the two apart afterwards.
 */
function createRequestSignal(callerSignal: AbortSignal | undefined, timeoutMs: number) {
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const abortFromCaller = () => controller.abort(callerSignal?.reason);
  if (callerSignal?.aborted) abortFromCaller();
  else callerSignal?.addEventListener("abort", abortFromCaller, { once: true });

  return {
    signal: controller.signal,
    didTimeOut: () => timedOut,
    dispose: () => {
      clearTimeout(timer);
      callerSignal?.removeEventListener("abort", abortFromCaller);
    },
  };
}
