import { track } from '@vercel/analytics';
import { readPreferences } from './consent';
import { isPublicAnalyticsPath } from './analyticsPolicy';

/**
 * Thin wrapper over Vercel Web Analytics custom events.
 *
 * Optional measurement requires the visitor's analytics choice and is limited
 * to known public routes. Do not send free-form event properties.
 *
 * Keep the event set small and the names stable: renaming an event splits its
 * history in the dashboard. Never pass anything that identifies a person
 * (name, email, phone) as a property — only coarse, non-PII context.
 */
export type AnalyticsEvent =
  | 'test_started' // visitor begins the level test (registration form submitted)
  | 'test_completed' // visitor answers the final question
  | 'whatsapp_click' // floating WhatsApp button opened
  | 'exam_click' // outbound click to the full CEFR practice exam (separate app)
  | 'lead_submitted'; // any lead form stored successfully

export function trackEvent(
  event: AnalyticsEvent,
  _props?: Record<string, string | number | boolean | null>,
): void {
  if (typeof window === 'undefined' || !readPreferences()?.analytics ||
      !isPublicAnalyticsPath(window.location.pathname) || window.location.search) return;
  try {
    track(event);
  } catch {
    // Analytics must never break a user flow.
  }
}
