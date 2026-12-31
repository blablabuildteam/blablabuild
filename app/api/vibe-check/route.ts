import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { nanoid } from 'nanoid';
import { linkVisitorIdentity, recordSiteEvents } from '@/lib/site-insights';
import { sanitizeAttribution, sanitizeRef } from '@/lib/attribution-shared';
import { sendToCrm } from '@/lib/crm';
import { PRESCAN_CONSENT_VERSION, emailMatchesDomain, normalizeDomain } from '@/lib/vibe-check';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FREE_MAIL = new Set([
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'hotmail.nl',
  'outlook.com',
  'outlook.nl',
  'live.com',
  'live.nl',
  'icloud.com',
  'me.com',
  'yahoo.com',
  'ziggo.nl',
  'kpnmail.nl',
  'proton.me',
  'protonmail.com',
]);

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function cleanList(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, maxItems);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  // Honeypot: real visitors never see this field.
  if (typeof body.website === 'string' && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 200).toLowerCase();
  const message = clean(body.message, 2000);
  const source = clean(body.source, 60) || 'vibe-check';
  const built = cleanList(body.built, 12);
  const data = cleanList(body.data, 8);
  const stage = clean(body.stage, 40);
  const risk = ['high', 'mid', 'low'].includes(body.risk as string) ? (body.risk as string) : '';
  const role = clean(body.role, 120);
  const kind = body.kind === 'prescan' ? 'prescan' : 'call';
  const domain = kind === 'prescan' ? normalizeDomain(clean(body.domain, 300)) : '';
  const consent = kind === 'prescan' && body.consent === true;
  const consentVersion = clean(body.consentVersion, 20) || PRESCAN_CONSENT_VERSION;
  const lang = body.lang === 'en' ? 'en' : 'nl';
  const visitorId =
    typeof body.visitorId === 'string' && body.visitorId ? body.visitorId.slice(0, 64) : `vc_${nanoid(10)}`;

  if (!name || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'missing_fields' }, { status: 400 });
  }
  // A scan without a valid target and explicit consent is never accepted.
  if (kind === 'prescan' && (!domain || !consent)) {
    return NextResponse.json({ error: 'missing_consent' }, { status: 400 });
  }
  const domainMatch = kind === 'prescan' ? emailMatchesDomain(email, domain) : null;
  // Proof of consent: when, from where, and which wording.
  const consentIp = consent ? (req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 64) : '';

  const emailDomain = email.split('@')[1] || '';
  const company = emailDomain && !FREE_MAIL.has(emailDomain) ? emailDomain : '';

  const leadId = `vc_${nanoid(12)}`;
  const now = new Date().toISOString();
  let stored = false;
  let mailed = false;
  const attribution = sanitizeAttribution(body.attribution);
  const ref = sanitizeRef(body.ref);

  // Runs next to the mail, so a slow CRM doesn't add up for the visitor.
  const crm = sendToCrm({
    leadId,
    kind,
    at: now,
    name,
    email,
    role: role || null,
    message: message || null,
    domain: domain || null,
    domainMatch,
    consentAt: consent ? now : null,
    consentIp: consentIp || null,
    consentVersion: consent ? consentVersion : null,
    built: built.join(', ') || null,
    data: data.join(', ') || null,
    stage: stage || null,
    risk: risk || null,
    ref,
    attribution,
  });

  try {
    const res = await recordSiteEvents([
      {
        id: leadId,
        ts: now,
        type: 'lead',
        name: kind === 'prescan' ? 'vibe_check_prescan' : 'vibe_check_request',
        path: '/vibe-check',
        visitorId,
        sessionId: leadId,
        meta: {
          email,
          name,
          company: company || null,
          message: message || null,
          role: role || null,
          kind,
          domain: domain || null,
          domainMatch,
          consentAt: consent ? now : null,
          consentIp: consentIp || null,
          consentVersion: consent ? consentVersion : null,
          built: built.join(',') || null,
          stage: stage || null,
          data: data.join(',') || null,
          risk: risk || null,
          source,
          lang,
          gclid: attribution?.gclid || null,
          gbraid: attribution?.gbraid || null,
          wbraid: attribution?.wbraid || null,
          campaign: attribution?.utmCampaign || null,
          term: attribution?.utmTerm || null,
          adConsent: attribution?.adConsent ?? null,
        },
      },
    ]);
    stored = res.db && res.stored > 0;
    await linkVisitorIdentity({ visitorId, email, name, company: company || undefined, linkedAt: now });
  } catch (err) {
    console.error('[vibe-check] insights write failed', err);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    try {
      const resend = new Resend(apiKey);
      const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
      const internalEmail = process.env.RESEND_INTERNAL_EMAIL || 'team@blablabuild.com';
      const { error } = await resend.emails.send({
        from: `blablabuild <${fromEmail}>`,
        to: internalEmail,
        reply_to: email,
        subject:
          kind === 'prescan'
            ? `Pre-scan aanvraag: ${domain} (${name})${domainMatch ? '' : ' [eigenaarschap verifiëren]'}`
            : `Verkenningsgesprek${risk === 'high' ? ' [hoog risico]' : ''}: ${name}${company ? ` (${company})` : ''}`,
        html: internalHtml({
          name,
          email,
          company,
          message,
          source,
          lang,
          leadId,
          built,
          stage,
          data,
          risk,
          role,
          kind,
          domain,
          domainMatch,
          consentAt: consent ? now : '',
          consentIp,
          consentVersion: consent ? consentVersion : '',
          campaign: attribution
            ? [attribution.gclid || attribution.gbraid || attribution.wbraid ? 'Google Ads' : attribution.utmSource, attribution.utmCampaign, attribution.utmTerm]
                .filter(Boolean)
                .join(' · ')
            : ref
              ? 'Persoonlijke link uit de outreach'
              : '',
        }),
      });
      if (error) throw error;
      mailed = true;
    } catch (err) {
      console.error('[vibe-check] internal mail failed', err);
    }
  } else {
    console.warn('[vibe-check] RESEND_API_KEY missing, mail skipped');
  }

  const inCrm = await crm;

  if (!stored && !mailed && !inCrm) {
    return NextResponse.json({ error: 'not_delivered' }, { status: 502 });
  }

  return NextResponse.json({ ok: true, leadId });
}

function internalHtml(lead: {
  name: string;
  email: string;
  company: string;
  message: string;
  source: string;
  lang: string;
  leadId: string;
  built: string[];
  stage: string;
  data: string[];
  risk: string;
  role: string;
  kind: 'prescan' | 'call';
  domain: string;
  domainMatch: boolean | null;
  consentAt: string;
  consentIp: string;
  consentVersion: string;
  campaign: string;
}): string {
  const row = (label: string, value: string, href?: string) =>
    value
      ? `<tr><td style="padding:8px 12px 8px 0;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:.06em;vertical-align:top;white-space:nowrap;">${label}</td><td style="padding:8px 0;font-size:15px;">${
          href ? `<a href="${escapeHtml(href)}" style="color:#14181d;">${escapeHtml(value)}</a>` : escapeHtml(value)
        }</td></tr>`
      : '';

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f1ede4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#14181d;">
    <div style="max-width:620px;margin:0 auto;padding:24px;">
      <div style="background:#0a0b0e;color:#ffffff;padding:22px 24px;border-radius:4px 4px 0 0;">
        <div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#CEFF00;">Nieuwe lead · ${lead.kind === 'prescan' ? 'Pre-scan' : 'Vibe Check'}</div>
        <div style="margin-top:8px;font-size:22px;font-weight:600;">${escapeHtml(lead.name)}</div>
      </div>
      <div style="background:#ffffff;padding:20px 24px;border-radius:0 0 4px 4px;">
        <table style="border-collapse:collapse;width:100%;">
          ${row('E-mail', lead.email, `mailto:${lead.email}`)}
          ${row('Route', lead.kind === 'prescan' ? 'Gratis pre-scan' : 'Verkenningsgesprek')}
          ${row('Herkomst', lead.campaign)}
          ${row('Functie', lead.role)}
          ${row('Bedrijf', lead.company, lead.company ? `https://${lead.company}` : undefined)}
          ${row('Domein', lead.domain, lead.domain ? `https://${lead.domain}` : undefined)}
          ${
            lead.kind === 'prescan'
              ? row(
                  'Eigenaarschap',
                  lead.domainMatch
                    ? 'E-maildomein hoort bij het domein'
                    : 'E-maildomein hoort NIET bij het domein: eerst eigenaarschap verifiëren'
                )
              : ''
          }
          ${row('Toestemming', lead.consentAt ? `${lead.consentAt} · IP ${lead.consentIp || 'onbekend'} · tekst ${lead.consentVersion}` : '')}
          ${row('Gebouwd met', lead.built.join(', '))}
          ${row('Status', lead.stage)}
          ${row('Gegevens', lead.data.join(', '))}
          ${row('Inschatting', lead.risk)}
        </table>
        <div style="margin-top:16px;padding:14px 16px;background:#f8f6f0;border-left:3px solid #CEFF00;font-size:15px;line-height:1.5;white-space:pre-wrap;">${
          lead.message ? escapeHtml(lead.message) : '<span style="color:#6b7280;">Geen opmerkingen.</span>'
        }</div>
        <p style="margin:18px 0 0;font-size:12px;color:#6b7280;">Bron: ${escapeHtml(lead.source)} · taal: ${lead.lang} · ${lead.leadId}<br/>Beantwoorden gaat direct naar de aanvrager.</p>
      </div>
    </div>
  </body>
</html>`;
}
