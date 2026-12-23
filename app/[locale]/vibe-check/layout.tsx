import type { Metadata } from 'next';

const COPY = {
  nl: {
    title: 'Vibe Check: AI security voor apps en websites | blablabuild',
    description:
      'Gebouwd met Lovable, Cursor, Claude Code of Codex? Een ervaren security lead zoekt de lekken in je app of website en legt uit wat ze voor je bedrijf betekenen. Vanaf €4.000, inclusief hertest.',
  },
  en: {
    title: 'Vibe Check: AI security for apps and websites | blablabuild',
    description:
      'Built with Lovable, Cursor, Claude Code or Codex? An experienced security lead finds the leaks in your app or website and explains what they mean for your business. From €4,000, retest included.',
  },
} as const;

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const lang = params.locale === 'en' ? 'en' : 'nl';
  const { title, description } = COPY[lang];

  return {
    title,
    description,
    alternates: {
      canonical: lang === 'en' ? '/en/vibe-check' : '/vibe-check',
      languages: { nl: '/vibe-check', en: '/en/vibe-check' },
    },
    openGraph: { title, description, url: lang === 'en' ? '/en/vibe-check' : '/vibe-check', type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default function VibeCheckLayout({ children }: { children: React.ReactNode }) {
  return children;
}
