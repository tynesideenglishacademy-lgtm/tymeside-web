import { CONSENT_CHANGED_EVENT, readPreferences } from './consent';
import { isPublicAnalyticsPath } from './analyticsPolicy';

const CONTAINER = 'GTM-NBX29MBB';
const MEASUREMENT = 'G-TEKX8WJL6T';
const CANONICAL_ORIGIN = 'https://www.tynesideacademy.com';
const enabled = import.meta.env.VITE_GTM_CONTAINER_ID === CONTAINER;
const previewDiagnostics = import.meta.env.VITE_GTM_PREVIEW_DIAGNOSTICS === 'true';
const denied = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    'ga-disable-G-TEKX8WJL6T'?: boolean;
  }
}

let script: HTMLScriptElement | undefined;
let loaded = false;
let lastPath: string | undefined;

function command(..._parameters: unknown[]): void {
  // Google uses the Arguments object to distinguish commands from data-layer events.
  (window.dataLayer ??= []).push(arguments);
}

function activePath(): string | undefined {
  const { hostname, pathname, search } = window.location;
  const tagAssistantPreview = previewDiagnostics && hostname.endsWith('.vercel.app') && /^\?gtm_debug=\d+$/.test(search);
  if (!readPreferences()?.analytics || (search && !tagAssistantPreview) || !isPublicAnalyticsPath(pathname)) return;
  return pathname.replace(/\/+$/, '') || '/';
}

function stopCollection(): void {
  if (window['ga-disable-G-TEKX8WJL6T']) return;
  window['ga-disable-G-TEKX8WJL6T'] = true;
  command('consent', 'update', denied);
}

function sendPageView(path: string): void {
  if (lastPath === path) return;
  lastPath = path;
  const pageLocation = CANONICAL_ORIGIN + path;
  command('set', { page_location: pageLocation, page_referrer: '' });
  command('event', 'page_view', { send_to: MEASUREMENT, page_location: pageLocation, page_referrer: '' });
}

export function updateGoogleAnalytics(): void {
  if (!enabled) return;
  const path = activePath();
  if (!path) {
    if (script) {
      stopCollection();
      // Private or query-bearing documents must never keep the container alive.
      window.location.reload();
    }
    return;
  }
  if (loaded) {
    sendPageView(path);
    return;
  }
  if (script) return;

  window['ga-disable-G-TEKX8WJL6T'] = false;
  command('consent', 'default', denied);
  command('consent', 'update', { ...denied, analytics_storage: 'granted' });
  command('set', {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: CANONICAL_ORIGIN + path,
    page_referrer: '',
  });
  window.dataLayer!.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  window.addEventListener(CONSENT_CHANGED_EVENT, () => {
    // The consent manager reloads after withdrawal. Disable transmission first.
    if (!readPreferences()?.analytics) stopCollection();
  });

  const containerScript = document.createElement('script');
  containerScript.id = 'tea-google-tag-manager';
  containerScript.async = true;
  containerScript.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER}`;
  containerScript.onload = () => {
    loaded = true;
    const currentPath = activePath();
    if (currentPath) sendPageView(currentPath);
  };
  // Do not queue a second bootstrap on this document if the provider is unavailable.
  script = containerScript;
  document.head.append(containerScript);
}
