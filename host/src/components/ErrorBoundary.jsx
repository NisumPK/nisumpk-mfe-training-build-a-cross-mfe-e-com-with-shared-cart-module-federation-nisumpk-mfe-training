import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an MFE error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mfe-error-fallback">
          <div className="error-icon">⚠️</div>
          <h3>This micro-frontend is currently unavailable.</h3>
          <p>The remote application could not be loaded. Please check if the service is running.</p>
          <button className="btn-retry" onClick={this.handleRetry}>
            Retry Loading
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
