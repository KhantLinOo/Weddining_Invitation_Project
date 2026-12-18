import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled application error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F3] text-[#222622] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#DDD7C9] bg-white p-10 text-center">
            <h1 className="font-display text-3xl font-medium tracking-tight text-[#222622]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5A625A]">
              Please reload the page to return to Htin Lin &amp; Hnin&apos;s wedding invitation.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center bg-[#4F6352] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3D4E40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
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
