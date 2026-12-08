import { AppProviders } from "@/app/AppProviders";
import { JourneyBuilderPage } from "@/pages/JourneyBuilderPage";

export function App() {
  return (
    <AppProviders>
      <JourneyBuilderPage />
    </AppProviders>
  );
}
