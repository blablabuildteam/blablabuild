/** Shared by the browser and /api/vibe-check. */

export type Attribution = {
  gclid?: string;
  /** Google's click ids for iOS traffic, where gclid is often missing. */
  gbraid?: string;
  wbraid?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  landingPage?: string;
  clickedAt?: string;
  /** Marketing consent at the moment of sending. False: never upload to Google. */
  adConsent: boolean;
};

export const CLICK_ID_RE = /^[A-Za-z0-9_-]{10,300}$/;

/**
 * Personal code from an outreach link (?ref=), made by newRefCode() in the CRM: 8 characters,
 * without i, l, o, 0 and 1. Strict on purpose: other sites add their own ?ref=producthunt,
 * and those must not show up in the CRM as our outreach.
 */
const REF_RE = /^[a-hjkmnp-z2-9]{8}$/;

export function sanitizeRef(value: unknown): string | null {
  return typeof value === 'string' && REF_RE.test(value) ? value : null;
}

/** The same code inside a URL. Also inlined in the Google tag, so keep it free of flags beyond g. */
export const REF_PARAM = /([?&])ref=[a-hjkmnp-z2-9]{8}(?:&|(?=#|$))/g;

/** For every URL that goes to analytics: the personal code is for the CRM only. */
export function withoutRef(url: string): string {
  return url.replace(REF_PARAM, '$1').replace(/[?&](?=#|$)/, '');
}

/** Never trust the browser: keep known fields, in known shapes. */
export function sanitizeAttribution(value: unknown): Attribution | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const id = (k: string) => (typeof v[k] === 'string' && CLICK_ID_RE.test(v[k] as string) ? (v[k] as string) : undefined);
  const text = (k: string) => (typeof v[k] === 'string' ? (v[k] as string).trim().slice(0, 120) || undefined : undefined);
  const clicked = typeof v.clickedAt === 'string' ? Date.parse(v.clickedAt) : NaN;
  const out: Attribution = {
    gclid: id('gclid'),
    gbraid: id('gbraid'),
    wbraid: id('wbraid'),
    utmSource: text('utmSource'),
    utmMedium: text('utmMedium'),
    utmCampaign: text('utmCampaign'),
    utmContent: text('utmContent'),
    utmTerm: text('utmTerm'),
    landingPage: text('landingPage'),
    clickedAt: Number.isFinite(clicked) ? new Date(clicked).toISOString() : undefined,
    adConsent: v.adConsent === true,
  };
  const useful = out.gclid || out.gbraid || out.wbraid || out.utmSource || out.utmMedium || out.utmCampaign;
  return useful ? out : null;
}
