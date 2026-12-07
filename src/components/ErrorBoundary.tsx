import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  title: string;
  body: string;
  resetLabel: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Keeps an unexpected exception inside one tool from blanking the whole SPA.
 * Deliberately does not log or report anything: inputs must never leave the browser.
 * Remount with a different `key` (e.g. the current route) to reset it.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally empty (no console output, no telemetry).
  }

  private reset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div
        role="alert"
        className="p-6 rounded-xl border border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/35 dark:text-red-100"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h1 className="text-lg font-semibold">{this.props.title}</h1>
            <p className="mt-1 text-sm">{this.props.body}</p>
            <button
              type="button"
              onClick={this.reset}
              className="mt-4 inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-red-700 hover:bg-red-800 text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {this.props.resetLabel}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
