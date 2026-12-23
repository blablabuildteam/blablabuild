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
