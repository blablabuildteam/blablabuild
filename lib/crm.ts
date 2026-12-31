/**
 * Sends a Vibe Check request to the CRM (blablabuildteam/crm, /api/webhooks/website).
 * Off until CRM_WEBHOOK_SECRET is set, so previews never create real leads by accident.
 * The value must equal WEBSITE_WEBHOOK_SECRET in the CRM project.
 */
const CRM_WEBHOOK_URL = process.env.CRM_WEBHOOK_URL || 'https://crm.blablabuild.com/api/webhooks/website';

export async function sendToCrm(lead: Record<string, unknown>): Promise<boolean> {
  const secret = process.env.CRM_WEBHOOK_SECRET;
  if (!secret) {
    console.warn('[crm] CRM_WEBHOOK_SECRET missing, lead not forwarded');
    return false;
  }
  try {
    const res = await fetch(CRM_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-webhook-secret': secret },
      body: JSON.stringify(lead),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('[crm] lead refused', res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (err) {
    console.error('[crm] unreachable', err);
    return false;
  }
}
