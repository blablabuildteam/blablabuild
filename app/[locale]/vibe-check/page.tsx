'use client';

import { useLocale } from 'next-intl';
import V2Nav from '@/components/v2/V2Nav';
import V2Footer from '@/components/v2/V2Footer';
import VibeCheck from '@/components/v2/VibeCheck';

export default function VibeCheckPage() {
  const locale = useLocale();
  const lang = locale === 'en' ? 'en' : 'nl';

  return (
    <div className="min-h-screen w-full bg-[#0a0b0e] text-white">
      <V2Nav />
      <main>
        <VibeCheck lang={lang} />
      </main>
      <V2Footer prescan />
    </div>
  );
}
