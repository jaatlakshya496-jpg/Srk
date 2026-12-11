import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0C0B0A] px-4 text-[#F5F1EA]">
          <div className="max-w-md rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-6 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
              Something went wrong
            </h2>
            <p className="mt-3 text-sm text-[#A89F91]">
              We encountered an issue loading this view. Please reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#0C0B0A] transition-colors hover:bg-[#E5C585]"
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
