import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  mfeName: string;
  children: ReactNode;
  fallbackPort?: number;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[ErrorBoundary] Failed to load remote "${this.props.mfeName}":`, error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="remote-error-box" data-testid={`error-boundary-${this.props.mfeName}`}>
          <AlertTriangle size={36} color="#f43f5e" style={{ marginBottom: '1rem' }} />
          <h3 className="remote-error-title">
            Failed to Load Remote: {this.props.mfeName}
          </h3>
          <p className="remote-error-desc">
            The remote micro frontend on port {this.props.fallbackPort || 'remote'} is unavailable or offline.
            Ensure the remote dev/preview server is running.
          </p>
          <div style={{
            background: 'rgba(0,0,0,0.3)',
            padding: '0.5rem',
            borderRadius: '4px',
            fontSize: '0.75rem',
            color: '#f87171',
            marginBottom: '1rem',
            textAlign: 'left',
            fontFamily: 'monospace'
          }}>
            {this.state.error?.message}
          </div>
          <button type="button" className="btn-retry" onClick={this.handleRetry}>
            <RefreshCw size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} />
            Retry Connection
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
export default ErrorBoundary;
