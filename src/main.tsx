import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ErrorState } from "@/components/ui/ErrorState";
import "@/styles/global.css";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error('Missing <div id="root"> in index.html');
const root = createRoot(rootElement);

// The app is imported dynamically so that configuration errors thrown while
// its modules load (invalid env vars, unknown data source ids) are shown on
// screen instead of leaving a blank page. Errors during rendering are
// handled by the ErrorBoundary inside the app.
import("@/app/App")
  .then(({ App }) =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
  .catch((error: unknown) => root.render(<ErrorState error={error} />));
