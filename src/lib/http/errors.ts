/**
 * Every failure the HTTP layer can produce is an ApiError subclass, so
 * callers can branch with `instanceof` instead of parsing message strings.
 *
 *   ApiError
 *   ├── HttpError             server answered with a non-2xx status
 *   ├── NetworkError          no usable answer (server down, DNS, CORS)
 *   │   └── TimeoutError      ...because it took longer than the timeout
 *   └── InvalidResponseError  answered 2xx, but the body is unusable
 */
export class ApiError extends Error {
  readonly url: string;

  constructor(message: string, url: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
    this.url = url;
  }
}

export class HttpError extends ApiError {
  readonly status: number;
  /** Raw response body, useful for logging server-side error details. */
  readonly responseBody: string;

  constructor(url: string, status: number, statusText: string, responseBody: string) {
    super(`Request to ${url} failed with ${status} ${statusText}`.trim(), url);
    this.status = status;
    this.responseBody = responseBody;
  }
}

export class NetworkError extends ApiError {
  constructor(url: string, options?: ErrorOptions) {
    super(`Could not reach ${url}`, url, options);
  }
}

export class TimeoutError extends NetworkError {
  readonly timeoutMs: number;

  constructor(url: string, timeoutMs: number) {
    super(url);
    this.message = `Request to ${url} timed out after ${timeoutMs} ms`;
    this.timeoutMs = timeoutMs;
  }
}

export class InvalidResponseError extends ApiError {}

/** True when a request was cancelled by its caller (not a real failure). */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
