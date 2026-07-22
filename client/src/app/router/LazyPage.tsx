import { Component, Suspense, type ReactNode } from "react";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { Button } from "../../components/ui/Button";

type Props = { children: ReactNode };
type State = { error: Error | null };

class LazyErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 px-4 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            This page failed to load
          </p>
          <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
            The server may be unavailable or a script chunk could not be fetched.
            Reload the page or return to the dashboard.
          </p>
          <div className="mt-2 flex gap-2">
            <Button variant="outline" onClick={() => window.location.reload()}>
              Reload
            </Button>
            <Button onClick={() => (window.location.href = "/dashboard")}>
              Dashboard
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function LazyPage({ children }: { children: ReactNode }) {
  return (
    <LazyErrorBoundary>
      <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
    </LazyErrorBoundary>
  );
}
