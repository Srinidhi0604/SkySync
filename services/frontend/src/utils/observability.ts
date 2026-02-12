/**
 * Observability & Error Tracking for Dark Cinematic UI
 * 
 * - Sentry error tracking
 * - UI metrics collection
 * - Performance monitoring
 */

// Sentry initialization (optional, only if DSN provided)
let Sentry: any = null;

if (typeof window !== 'undefined') {
  // Dynamically load Sentry if DSN is available
  const SENTRY_DSN =
    (window as any).__SENTRY_DSN__ ||
    (typeof process !== "undefined" && typeof process.env !== "undefined" && (process.env as any).VITE_SENTRY_DSN);
  
  if (SENTRY_DSN) {
    // In production, you'd import: import * as Sentry from '@sentry/react'
    // For now, we provide a stub that can be replaced
    console.log('[Observability] Sentry DSN detected, but Sentry not loaded. Install @sentry/react to enable.');
  }
}

// Feature flag state
function getNewUiFlag(): boolean {
  if (typeof window !== 'undefined' && (window as any).__FEATURE_FLAG_NEW_UI__ !== undefined) {
    return !!(window as any).__FEATURE_FLAG_NEW_UI__;
  }
  if (typeof localStorage !== "undefined") {
    const stored = localStorage.getItem("FEATURE_FLAG_NEW_UI");
    if (stored === "true") return true;
    if (stored === "false") return false;
  }
  return true;
}

const FEATURE_FLAG_NEW_UI = getNewUiFlag();

/**
 * Capture error with context
 */
export function captureError(error: Error, context?: Record<string, any>) {
  const errorContext = {
    ...context,
    ui_version: FEATURE_FLAG_NEW_UI ? 'cinematic' : 'legacy',
    route: typeof window !== 'undefined' ? window.location.hash : 'unknown',
    timestamp: new Date().toISOString(),
  };

  // If Sentry is available, use it
  if (Sentry && Sentry.captureException) {
    Sentry.captureException(error, { extra: errorContext });
  } else {
    // Fallback: console + optional metrics endpoint
    console.error('[Error]', error, errorContext);
    sendMetrics('error', { error: error.message, ...errorContext });
  }
}

/**
 * Send UI metrics to collector endpoint
 * (No backend changes required - sends to external collector or logs)
 */
export function sendMetrics(event: string, data: Record<string, any>) {
  const metricsEndpoint =
    (typeof window !== 'undefined' && (window as any).__METRICS_ENDPOINT__) ||
    (typeof process !== "undefined" && typeof process.env !== "undefined" && (process.env as any).VITE_METRICS_ENDPOINT) ||
    null;

  if (!metricsEndpoint) {
    // No metrics endpoint configured, skip
    return;
  }

  const payload = {
    event,
    ...data,
    ui_version: FEATURE_FLAG_NEW_UI ? 'cinematic' : 'legacy',
    timestamp: new Date().toISOString(),
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
  };

  // Send asynchronously (fire and forget)
  fetch(metricsEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true, // Ensure request completes even if page unloads
  }).catch((err) => {
    // Silently fail - metrics should never break the app
    console.warn('[Metrics] Failed to send:', err);
  });
}

/**
 * Track page load performance
 */
export function trackPageLoad() {
  if (typeof window === 'undefined' || !window.performance) return;

  const perf = window.performance;
  const nav = perf.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

  if (nav) {
    const metrics = {
      page_load_time: nav.loadEventEnd - nav.fetchStart,
      dom_content_loaded: nav.domContentLoadedEventEnd - nav.fetchStart,
      first_paint: 0,
      first_contentful_paint: 0,
    };

    // Get paint metrics if available
    const paint = perf.getEntriesByType('paint');
    paint.forEach((entry) => {
      if (entry.name === 'first-paint') {
        metrics.first_paint = entry.startTime;
      } else if (entry.name === 'first-contentful-paint') {
        metrics.first_contentful_paint = entry.startTime;
      }
    });

    sendMetrics('page_load', {
      route: window.location.hash || '/',
      ...metrics,
    });
  }
}

/**
 * Track API call latency
 */
export function trackAPICall(endpoint: string, method: string, duration: number, status: number) {
  sendMetrics('api_call', {
    endpoint,
    method,
    duration_ms: duration,
    status,
  });
}

/**
 * Track user interaction
 */
export function trackInteraction(action: string, target: string, data?: Record<string, any>) {
  sendMetrics('interaction', {
    action,
    target,
    ...data,
  });
}

// Auto-track page load on mount
if (typeof window !== 'undefined') {
  if (document.readyState === 'complete') {
    trackPageLoad();
  } else {
    window.addEventListener('load', trackPageLoad);
  }
}

