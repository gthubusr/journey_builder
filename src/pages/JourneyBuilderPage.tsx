import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { env } from "@/config/env";
import { JourneyBuilder } from "@/features/journeyBuilder/JourneyBuilder";
import { useAsync } from "@/hooks/useAsync";
import { blueprintService } from "@/services";

const BLUEPRINT_REF = { tenantId: env.tenantId, blueprintId: env.blueprintId };

// Defined outside the component so it is the same function on every
// render, which is what useAsync needs to avoid refetching.
const loadBlueprint = (signal: AbortSignal) =>
  blueprintService.getBlueprint(BLUEPRINT_REF, signal);

/** Fetches the blueprint and shows loading, error (with retry) or the builder. */
export function JourneyBuilderPage() {
  const { state, retry } = useAsync(loadBlueprint);

  switch (state.status) {
    case "loading":
      return <LoadingState label="Loading blueprint…" />;
    case "error":
      return <ErrorState error={state.error} onRetry={retry} />;
    case "success":
      return <JourneyBuilder blueprint={state.data} />;
  }
}
