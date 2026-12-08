import {
  HttpError,
  InvalidResponseError,
  NetworkError,
  TimeoutError,
} from "@/lib/http/errors";

export interface ErrorDescription {
  title: string;
  detail: string;
}

/** Turns any thrown value into text a user (or reviewer) can act on. */
export function describeError(error: unknown): ErrorDescription {
  if (error instanceof TimeoutError) {
    return { title: "The server took too long to respond", detail: error.message };
  }
  if (error instanceof NetworkError) {
    // The mock-server hint only makes sense to developers.
    const hint = import.meta.env.DEV
      ? ' Is the mock server running? Start it with "npm run server" (or use "npm run dev:all").'
      : " Please check your connection and try again.";
    return { title: "Could not reach the server", detail: `${error.message}.${hint}` };
  }
  if (error instanceof HttpError) {
    return {
      title: `The server returned an error (${error.status})`,
      detail: error.message,
    };
  }
  if (error instanceof InvalidResponseError) {
    return {
      title: "The server sent data in an unexpected format",
      detail: error.message,
    };
  }
  if (error instanceof Error) {
    return { title: "Something went wrong", detail: error.message };
  }
  return { title: "Something went wrong", detail: String(error) };
}
