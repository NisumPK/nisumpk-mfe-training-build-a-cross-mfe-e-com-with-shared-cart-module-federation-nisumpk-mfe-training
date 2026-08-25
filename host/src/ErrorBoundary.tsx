import React from 'react';

interface ErrorBoundaryProps {
  name: string;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="error-box" role="alert">
          <h2>{this.props.name} MFE failed to load</h2>
          <p>{this.state.error.message}</p>
          <p>
            Start the remote with <code>npm run build</code> then <code>npm run preview</code> on
            its port, then refresh this page.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
