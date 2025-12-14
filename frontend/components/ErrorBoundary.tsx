'use client';

import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Suppress removeChild errors during navigation
    if (error.message?.includes('removeChild') || 
        error.message?.includes('Cannot read properties of null')) {
      console.warn('Suppressed navigation cleanup error:', error.message);
      // Reset error state after a brief moment
      setTimeout(() => {
        this.setState({ hasError: false, error: null });
      }, 0);
      return;
    }
    
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError && this.state.error) {
      // Check if it's a navigation error that we can safely ignore
      if (this.state.error.message?.includes('removeChild') || 
          this.state.error.message?.includes('Cannot read properties of null')) {
        return this.props.children;
      }

      return this.props.fallback || this.props.children;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

