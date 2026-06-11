import { Alert } from 'react-native';

/**
 * Lightweight global error capture. Surfaces uncaught JS errors (including ones
 * thrown at startup / on background queues) instead of letting React Native
 * silently abort the process in a release build:
 *  - logs the full message + stack to the device log (visible via idevicesyslog
 *    / logcat / Metro),
 *  - notifies subscribers so the on-screen ErrorBoundary can show it,
 *  - shows a native alert as a last resort if nothing is mounted yet.
 */

type ErrorListener = (error: Error) => void;

let lastError: Error | null = null;
const listeners = new Set<ErrorListener>();
let alertShown = false;

export function getLastError(): Error | null {
  return lastError;
}

export function subscribeToErrors(listener: ErrorListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function reportError(error: Error, isFatal?: boolean): void {
  lastError = error;
  const tag = isFatal ? 'FATAL ' : '';
  console.error(`[RokuRemote] Uncaught ${tag}error: ${error?.message}\n${error?.stack ?? ''}`);

  listeners.forEach((listener) => {
    try {
      listener(error);
    } catch {
      // A failing listener must not mask the original error.
    }
  });

  // Pre-mount fallback: if no overlay can render yet, surface it once natively.
  if (listeners.size === 0 && !alertShown) {
    alertShown = true;
    try {
      Alert.alert('App error', error?.message ?? 'Unknown error');
    } catch {
      // ignore
    }
  }
}

type GlobalWithErrorUtils = {
  ErrorUtils?: {
    getGlobalHandler?: () => (error: Error, isFatal?: boolean) => void;
    setGlobalHandler?: (handler: (error: Error, isFatal?: boolean) => void) => void;
  };
};

export function installGlobalErrorHandler(): void {
  const errorUtils = (global as unknown as GlobalWithErrorUtils).ErrorUtils;
  if (!errorUtils?.setGlobalHandler) {
    return;
  }
  errorUtils.setGlobalHandler((error, isFatal) => {
    // Intentionally do NOT chain to the default handler, which aborts the app.
    // Keeping the process alive lets the ErrorBoundary overlay display the error.
    // (Sentry, when initialized, wraps this handler and captures the error first.)
    reportError(error, isFatal);
  });
}

// Install as early as possible (on first import) so errors thrown during module
// evaluation or app startup are captured too.
installGlobalErrorHandler();
