import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import PrescanLander, { HEADLINES, type AdVariant } from '@/components/v2/PrescanLander';

/**
 * Google Ads landing page. noindex: /vibe-check is the page for search engines.
 * `?v=` picks the headline that matches the ad group: ai | pentest (default: general).
 */
export const metadata: Metadata = {
  title: 'Gratis pre-scan van je app of website | blablabuild',
  description: 'Vul je domein in. Wij kijken van buitenaf of je app of website data lekt en bespreken de uitkomst met je. Gratis.',
  robots: { index: false, follow: false },
};

export default function PrescanLanderPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  // The ads are Dutch, so there is no English version.
  if (params.locale === 'en') redirect('/vibe-check');
  const v = searchParams.v;
  const variant: AdVariant = typeof v === 'string' && Object.hasOwn(HEADLINES, v) ? (v as AdVariant) : 'algemeen';
  return <PrescanLander variant={variant} />;
}
