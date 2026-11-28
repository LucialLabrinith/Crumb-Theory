import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF6F0] text-[#241315] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#FFFDF8] border border-[#C59B43]/50 p-8 text-center shadow-lg space-y-4">
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#8A611C]">
              CRUMB THEORY
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#6E1E2A]">
              Something went out of tune
            </h1>
            <p className="text-sm text-[#4A2E31]">
              Please reload the page to restore the Crumb Theory baking studio.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-6 py-2.5 text-xs font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] transition-colors cursor-pointer"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
