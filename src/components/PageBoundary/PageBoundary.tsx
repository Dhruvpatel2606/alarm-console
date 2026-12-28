import type { ErrorInfo, ReactNode } from 'react';
import { Component, Suspense } from 'react';
import type { PageBoundaryProps, PageBoundaryState } from './PageBoundary.types';
import './PageBoundary.scss';

// Error boundary sits OUTSIDE Suspense so it catches both lazy-load and render errors
export class PageBoundary extends Component<PageBoundaryProps, PageBoundaryState> {
  constructor(props: PageBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  // Runs automatically when a child throws an error during render
  static getDerivedStateFromError(error: Error): PageBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Something went wrong.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('PageBoundary caught an error:', error, info);
  }

  handleRetry = (): void => {
    this.setState({
      hasError: false,
      errorMessage: '',
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="nt-page-boundary-error" role="alert">
          <h2>Failed to load this page</h2>
          <p>{this.state.errorMessage}</p>
          <button
            type="button"
            className="nt-page-boundary-retry"
            onClick={this.handleRetry}
          >
            Retry
          </button>
        </div>
      );
    }

    return (
      <Suspense fallback={<div className="nt-page-boundary-fallback">Loading page...</div>}>
        {this.props.children}
      </Suspense>
    );
  }
}
