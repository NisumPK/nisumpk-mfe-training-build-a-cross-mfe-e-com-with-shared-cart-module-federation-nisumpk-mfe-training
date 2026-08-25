import { Component, type ErrorInfo, type ReactNode, Suspense, useState } from "react";

type RemoteErrorBoundaryProps = {
  children: ReactNode;
  name: string;
  onRetry: () => void;
};

type RemoteErrorBoundaryState = {
  error: Error | null;
};

class RemoteErrorBoundary extends Component<RemoteErrorBoundaryProps, RemoteErrorBoundaryState> {
  state: RemoteErrorBoundaryState = {
    error: null
  };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[remote-error] ${this.props.name}`, error, info);
  }

  componentDidUpdate(previousProps: RemoteErrorBoundaryProps) {
    if (previousProps.children !== this.props.children && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <section className="remote-fallback" role="alert">
        <p className="remote-fallback__label">{this.props.name} unavailable</p>
        <h2>This part of the shop could not load.</h2>
        <p>
          The shell is still running. Check that this remote is built and served, then try again.
        </p>
        <button onClick={this.props.onRetry}>Retry</button>
      </section>
    );
  }
}

type RemoteSlotProps = {
  children: ReactNode;
  fallback?: ReactNode;
  name: string;
};

export function RemoteSlot({ children, fallback, name }: RemoteSlotProps) {
  const [retryKey, setRetryKey] = useState(0);

  return (
    <RemoteErrorBoundary
      key={retryKey}
      name={name}
      onRetry={() => setRetryKey((currentKey) => currentKey + 1)}
    >
      <Suspense fallback={fallback ?? <div className="loading">Loading {name}...</div>}>
        {children}
      </Suspense>
    </RemoteErrorBoundary>
  );
}
