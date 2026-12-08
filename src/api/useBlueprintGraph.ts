import { useEffect, useState } from "react";
import { env } from "@/config/env";
import type { Blueprint } from "@/domain/models/blueprint";
import { blueprintService } from "@/services";

export type BlueprintGraphState =
  | { status: "loading" }
  | { status: "error"; error: Error }
  | { status: "ready"; blueprint: Blueprint };

/** Loads the blueprint once on mount and exposes loading/error/ready states. */
export function useBlueprintGraph(): BlueprintGraphState {
  const [state, setState] = useState<BlueprintGraphState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    blueprintService
      .getBlueprint(
        { tenantId: env.tenantId, blueprintId: env.blueprintId },
        controller.signal,
      )
      .then((blueprint) => setState({ status: "ready", blueprint }))
      .catch((error: Error) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", error });
      });
    return () => controller.abort();
  }, []);

  return state;
}
