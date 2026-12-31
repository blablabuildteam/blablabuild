import type { Metadata } from 'next';

const COPY = {
  nl: {
    title: 'Lekt jouw app of website data? Gratis pre-scan | blablabuild',
    description:
      'Begin met een gratis pre-scan van buitenaf. Verder kijken? Een ervaren security lead zoekt de lekken in je app of website en legt uit wat ze voor je bedrijf betekenen.',
  },
  en: {
    title: 'Is your app or website leaking data? Free pre-scan | blablabuild',
    description:
      'Start with a free pre-scan from the outside. Want to go deeper? An experienced security lead finds the leaks in your app or website and explains what they mean for your business.',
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
