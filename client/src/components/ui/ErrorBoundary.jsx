import React, { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Two-tier React Error Boundary component.
 *
 * Catches unhandled JavaScript exceptions in child component trees, logs the errors,
 * and renders an accessible fallback UI rather than crashing the whole page.
 *
 * Supports two presentation variants:
 * 1. `full`: Full-viewport dark recovery screen for the root application shell.
 * 2. `content`: Compact card-level fallback for isolating errors within page `<main>` content areas.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log unexpected runtime errors for diagnostic audit
    console.error('GymPilot Uncaught Runtime Error caught by ErrorBoundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    const { hasError, error } = this.state;
    const { children, variant = 'full', fallback } = this.props;

    if (!hasError) {
      return children;
    }

    if (typeof fallback === 'function') {
      return fallback({ error, reset: this.handleReset, resetErrorBoundary: this.handleReset });
    }

    if (fallback) {
      return fallback;
    }

    // Content area isolation variant (used inside layout <main> containers)
    if (variant === 'content') {
      return (
        <div
          role="alert"
          aria-live="assertive"
          className="w-full max-w-2xl mx-auto my-8 p-6 rounded-xl bg-[#141416] border border-rose-500/30 text-center space-y-4 animate-fade-in"
        >
          <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
              This section encountered an unexpected error
            </h3>
            <p className="text-xs text-[#8A8D93] max-w-md mx-auto leading-relaxed">
              {error?.message || 'An unexpected runtime issue occurred. Navigation and sidebar controls remain active.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={this.handleReset}
              className="px-4 py-2 rounded-lg bg-[#C8102E] text-white hover:bg-[#E01536] text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            >
              Try Again
            </button>
            <button
              onClick={this.handleReload}
              className="px-4 py-2 rounded-lg bg-[#1E1E22] hover:bg-[#27272A] text-[#8A8D93] hover:text-[#F4F4F5] text-xs font-medium border border-[#27272A] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    // Full-page application crash variant (used at the root App level)
    return (
      <div
        role="alert"
        aria-live="assertive"
        className="min-h-screen bg-[#0B0B0C] text-[#F4F4F5] flex items-center justify-center p-4 font-sans"
      >
        <div className="max-w-md w-full p-8 rounded-xl bg-[#141416] border border-[#27272A] text-center space-y-6 animate-fade-in">
          <div className="w-16 h-16 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8102E]">
              GymPilot System Recovery
            </span>
            <h2 className="text-2xl font-bold font-display uppercase text-[#F4F4F5]">
              Something went wrong
            </h2>
            <p className="text-xs text-[#8A8D93] leading-relaxed">
              An unexpected error interrupted the application. You can reload the app or try again.
            </p>
            {error?.message && (
              <p className="text-xs text-rose-300 font-mono bg-rose-950/60 border border-rose-500/30 rounded-lg p-2.5 break-words">
                {error.message}
              </p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={this.handleReset}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#C8102E] text-white hover:bg-[#E01536] text-xs font-semibold transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Try Again
            </button>
            <button
              onClick={this.handleReload}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#1E1E22] hover:bg-[#27272A] text-[#8A8D93] hover:text-[#F4F4F5] text-xs font-medium border border-[#27272A] transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reload Application
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
