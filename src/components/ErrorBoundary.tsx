import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorState } from "@/components/ui/ErrorState";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: unknown;
}

/**
 * Catches errors thrown while rendering any component below it and shows a
 * fallback instead of a blank page.
 *
 * This is the one class component in the app: React has no hook for
 * catching render errors (getDerivedStateFromError / componentDidCatch).
 * It does not catch errors in event handlers or async code; those are
 * handled where they happen (e.g. useAsync's error state).
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    // In production this would go to an error-reporting service.
    console.error("Unhandled UI error", error, info.componentStack);
  }

  private reset = () => this.setState({ error: null });

  render() {
    if (this.state.error !== null) {
      return <ErrorState error={this.state.error} onRetry={this.reset} />;
    }
    return this.props.children;
  }
}
