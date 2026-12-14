import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Furniture Art ErrorBoundary:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#141210] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E6DFD3] p-8 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B68D40] font-medium">
              FURNITURE ART
            </p>
            <h1 className="font-display text-3xl text-[#141210]">
              Something interrupted your showroom session
            </h1>
            <p className="text-sm text-[#5C5349] leading-relaxed">
              We encountered an unexpected application error. Please reload the page to continue browsing.
            </p>
            <pre className="text-xs font-mono bg-[#FAF7F2] border border-[#E6DFD3] p-3 overflow-x-auto text-[#3A2618]">
              {this.state.errorMessage.slice(0, 260)}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#3A2618] text-[#FAF7F2] text-sm font-medium hover:bg-[#24170E] transition-colors cursor-pointer"
            >
              Reload Showroom
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
