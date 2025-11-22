/**
 * Client-side error logging utility
 * Can be integrated with error tracking services like Sentry
 */

interface ErrorContext {
  user?: {
    id: string;
    email: string;
    role: string;
  };
  page?: string;
  action?: string;
  [key: string]: any;
}

class ErrorLogger {
  private isProduction = process.env.NODE_ENV === 'production';

  /**
   * Log an error with context
   */
  logError(error: Error, context?: ErrorContext) {
    // Always log to console in development
    if (!this.isProduction) {
      console.error('Error logged:', error, context);
    }

    // Send to error tracking service
    this.sendToErrorService(error, context);

    // Store recent errors in sessionStorage for debugging
    this.storeRecentError(error, context);
  }

  /**
   * Log a warning
   */
  logWarning(message: string, context?: ErrorContext) {
    console.warn('Warning:', message, context);
    
    // Optionally send warnings to tracking service
    if (this.isProduction) {
      this.sendToErrorService(new Error(message), {
        ...context,
        level: 'warning',
      });
    }
  }

  /**
   * Log an info message
   */
  logInfo(message: string, context?: ErrorContext) {
    if (!this.isProduction) {
      console.info('Info:', message, context);
    }
  }

  /**
   * Send error to tracking service (Sentry, Bugsnag, etc.)
   */
  private sendToErrorService(error: Error, context?: ErrorContext) {
    // TODO: Integrate with Sentry or other error tracking service
    // Example with Sentry:
    // if (window.Sentry) {
    //   Sentry.captureException(error, {
    //     contexts: {
    //       custom: context,
    //     },
    //   });
    // }

    // For now, just prepare the data
    const errorData = {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      ...context,
    };

    // You can send to your own API endpoint
    if (this.isProduction && typeof window !== 'undefined') {
      try {
        fetch('/api/errors/log', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(errorData),
          credentials: 'include',
        }).catch(() => {
          // Silently fail if error logging fails
        });
      } catch {
        // Silently fail
      }
    }
  }

  /**
   * Store recent errors in sessionStorage for debugging
   */
  private storeRecentError(error: Error, context?: ErrorContext) {
    if (typeof window === 'undefined') return;

    try {
      const recentErrors = this.getRecentErrors();
      recentErrors.unshift({
        message: error.message,
        stack: error.stack,
        context,
        timestamp: new Date().toISOString(),
      });

      // Keep only last 10 errors
      const trimmedErrors = recentErrors.slice(0, 10);
      sessionStorage.setItem('recentErrors', JSON.stringify(trimmedErrors));
    } catch {
      // Silently fail if sessionStorage is not available
    }
  }

  /**
   * Get recent errors from sessionStorage
   */
  getRecentErrors(): any[] {
    if (typeof window === 'undefined') return [];

    try {
      const stored = sessionStorage.getItem('recentErrors');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Clear recent errors
   */
  clearRecentErrors() {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('recentErrors');
      } catch {
        // Silently fail
      }
    }
  }
}

// Export singleton instance
export const errorLogger = new ErrorLogger();

// Global error handler
if (typeof window !== 'undefined') {
  // Catch unhandled errors
  window.addEventListener('error', (event) => {
    errorLogger.logError(event.error || new Error(event.message), {
      type: 'unhandled_error',
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  // Catch unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    errorLogger.logError(
      event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
      {
        type: 'unhandled_rejection',
      }
    );
  });
}

