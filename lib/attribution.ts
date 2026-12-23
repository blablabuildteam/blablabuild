/**
 * Ad attribution: which click brought this visitor in.
 *
 * The click id is read from the URL and kept in memory for this visit. It is only
 * written to the device after marketing consent, for as long as Google accepts
 * offline conversions (90 days). `adConsent` travels with the lead, so nobody
 * uploads a conversion to Google for someone who said no.
 */

import { hasConsent } from './consent';
import { CLICK_ID_RE, type Attribution } from './attribution-shared';

const KEY = 'bla_attribution';
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

type Click = Omit<Attribution, 'adConsent'>;
let current: Click | null = null;

function fromUrl(): Click | null {
  const q = new URLSearchParams(window.location.search);
  const id = (k: string) => {
    const v = q.get(k) || '';
    return CLICK_ID_RE.test(v) ? v : undefined;
  };
  const utm = (k: string) => q.get(`utm_${k}`)?.slice(0, 120) || undefined;
  const click: Click = {
    gclid: id('gclid'),
    gbraid: id('gbraid'),
    wbraid: id('wbraid'),
    utmSource: utm('source'),
    utmMedium: utm('medium'),
    utmCampaign: utm('campaign'),
    utmContent: utm('content'),
    utmTerm: utm('term'),
  };
  if (!Object.values(click).some(Boolean)) return null;
  return { ...click, landingPage: window.location.pathname, clickedAt: new Date().toISOString() };
}

function stored(): Click | null {
  if (!hasConsent('marketing')) return null;
  try {
    const click = JSON.parse(localStorage.getItem(KEY) || 'null') as Click | null;
    if (!click?.clickedAt || Date.now() - Date.parse(click.clickedAt) > MAX_AGE_MS) return null;
    return click;
  } catch {
    return null;
  }
}

function sync() {
  try {
    if (!hasConsent('marketing')) localStorage.removeItem(KEY);
    else if (current) localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // storage blocked: the in-memory copy still covers this visit
  }
}

/** Call once on page load. Returns a cleanup function. */
export function startAttribution(): () => void {
  current = fromUrl() || current;
  sync();
  window.addEventListener('consentUpdated', sync);
  return () => window.removeEventListener('consentUpdated', sync);
}

export function getAttribution(): Attribution | null {
  if (typeof window === 'undefined') return null;
  const click = current || fromUrl() || stored();
  return click ? { ...click, adConsent: hasConsent('marketing') } : null;
}
