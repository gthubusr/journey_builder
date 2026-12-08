import type { ValueOf } from "@/lib/types/valueOf";

export const HttpMethod = {
  Get: "GET",
  Post: "POST",
  Put: "PUT",
  Patch: "PATCH",
  Delete: "DELETE",
} as const;
export type HttpMethod = ValueOf<typeof HttpMethod>;

export type QueryParams = Readonly<Record<string, string | number | boolean | undefined>>;

/** Per-request options. Everything is optional. */
export interface RequestOptions {
  /** Appended to the URL as `?key=value`; `undefined` values are skipped. */
  query?: QueryParams;
  /** Merged over the client's default headers. */
  headers?: Readonly<Record<string, string>>;
  /** Lets the caller cancel the request (e.g. when a component unmounts). */
  signal?: AbortSignal;
  /** Overrides the client's default timeout for this request. */
  timeoutMs?: number;
}

export interface HttpClientConfig {
  /** e.g. "http://localhost:3000". Paths are resolved against it. */
  baseUrl: string;
  defaultHeaders?: Readonly<Record<string, string>>;
  /** Default request timeout. */
  timeoutMs?: number;
  /** Injected in tests; defaults to the global `fetch`. */
  fetchFn?: typeof fetch;
}
