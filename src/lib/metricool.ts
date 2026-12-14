import { readPreferences } from './consent';
import { isPublicAnalyticsPath } from './analyticsPolicy';

const TRACKER_SOURCE = 'https://tracker.metricool.com/resources/be.js';
const TRACKER_HASH = 'e059c5013520d60f9c8efd627cad2342';
const PUBLIC_HOSTS = new Set(['www.tynesideacademy.com', 'tynesideacademy.com']);

declare global {
  interface Window {
    beTracker?: { t: (options: { hash: string }) => void };
  }
}
let loading: Promise<void> | null = null;
let lastPage: string | null = null;
let requestVersion = 0;

function loadTracker(): Promise<void> {
  if (window.beTracker) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.id = 'tea-metricool-tracker';
    script.async = true;
    script.src = TRACKER_SOURCE;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      loading = null;
      reject(new Error('Metricool tracker unavailable'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Count real public-site page views, including React navigation, once per URL. */
export function trackMetricoolPage(page: string): void {
  // Keep local development, prerendering and Vercel previews out of real traffic.
  if (!PUBLIC_HOSTS.has(window.location.hostname) || !readPreferences()?.analytics ||
      !isPublicAnalyticsPath(window.location.pathname) || window.location.search) {
    ++requestVersion;
    lastPage = null;
    return;
  }
  if (lastPage === page) return;
  const version = ++requestVersion;
  lastPage = page;
  void loadTracker().then(() => {
    // The tracker reads the current document URL; skip superseded pending pages.
    if (requestVersion === version && readPreferences()?.analytics &&
        isPublicAnalyticsPath(window.location.pathname) && !window.location.search &&
        window.location.pathname === page) window.beTracker?.t({ hash: TRACKER_HASH });
  }).catch(() => {
    // Analytics failure must never interfere with navigation or form submission.
    if (requestVersion === version) lastPage = null;
  });
}
