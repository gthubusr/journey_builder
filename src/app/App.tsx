import { getEnabledDataSources } from "@/features/prefill/dataSources/config";
import { DataSourcesContext } from "@/features/prefill/dataSources/DataSourcesContext";
import { JourneyBuilderPage } from "@/pages/JourneyBuilderPage";

// Resolved once at startup from configuration (VITE_PREFILL_DATA_SOURCES).
const dataSources = getEnabledDataSources();

export function App() {
  return (
    <DataSourcesContext value={dataSources}>
      <JourneyBuilderPage />
    </DataSourcesContext>
  );
}
