import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Wishora ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F2EA] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5DAC8] p-8 text-center">
            <h1 className="font-display text-2xl text-[#123B32] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#57524C] mb-6 leading-relaxed">
              We encountered an unexpected issue while displaying this view. Please reload the page to continue.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#123B32] text-[#F7F2EA] text-sm font-medium hover:bg-[#0D2A24] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
