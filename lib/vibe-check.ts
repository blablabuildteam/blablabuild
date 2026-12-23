/** Shared between the Vibe Check request form and /api/vibe-check. */

/** Bump when the pre-scan consent wording changes; stored with every pre-scan request. */
export const PRESCAN_CONSENT_VERSION = '2026-12-23';

/** "https://App.Example.com/login?x=1" -> "app.example.com"; '' when it isn't a plausible hostname. */
export function normalizeDomain(input: string): string {
  const raw = input.trim().toLowerCase();
  if (!raw) return '';
  let host: string;
  try {
    host = new URL(raw.includes('://') ? raw : `https://${raw}`).hostname;
  } catch {
    return '';
  }
  host = host.replace(/\.$/, '');
  return /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) ? host : '';
}

/** True when the email's domain is the target or a parent of it (app.acme.nl ↔ jan@acme.nl). */
export function emailMatchesDomain(email: string, domain: string): boolean {
  const ed = email.split('@')[1]?.toLowerCase() || '';
  if (!ed || !domain) return false;
  return domain === ed || domain.endsWith(`.${ed}`) || ed.endsWith(`.${domain}`);
}
