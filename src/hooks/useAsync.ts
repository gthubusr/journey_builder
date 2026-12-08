import { useCallback, useEffect, useState } from "react";

/** The three states of any async operation, as a discriminated union. */
export type AsyncState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: unknown };

const LOADING: AsyncState<never> = { status: "loading" };

/**
 * Runs `load` and tracks its loading / success / error state.
 *
 * - `load` must be stable (wrap it in useCallback); when it changes, the
 *   previous request is cancelled and a new one starts.
 * - `retry()` runs the same request again.
 * - Requests are cancelled via AbortSignal when the component unmounts, so
 *   a late response never updates an unmounted component.
 *
 * Each result is stored together with the request that produced it. If the
 * request has changed since, that result is stale and "loading" is shown,
 * so we never flash old data for new inputs.
 */
export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    load: typeof load;
    attempt: number;
    state: AsyncState<T>;
  }>();

  useEffect(() => {
    const controller = new AbortController();
    const settle = (state: AsyncState<T>) => {
      if (!controller.signal.aborted) setResult({ load, attempt, state });
    };

    load(controller.signal).then(
      (data) => settle({ status: "success", data }),
      // If we aborted (unmount / new request), settle() ignores it; any other
      // error, including a timeout, becomes the error state.
      (error: unknown) => settle({ status: "error", error }),
    );

    return () => controller.abort();
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  const isCurrent = result?.load === load && result.attempt === attempt;
  const state: AsyncState<T> = isCurrent ? result.state : LOADING;

  return { state, retry };
}
