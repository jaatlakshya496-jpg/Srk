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
        <div className="flex min-h-screen items-center justify-center bg-[#101010] px-4 text-[#F5F5F5]">
          <div className="max-w-md rounded-xl border border-white/10 bg-[#171717] p-6 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">
              Something went wrong
            </h2>
            <p className="mt-3 text-sm text-[#A7A7A7]">
              We encountered an issue loading this view. Please reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#C7A46A] px-5 py-2.5 text-sm font-semibold text-[#101010] hover:bg-[#D4B47E]"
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
