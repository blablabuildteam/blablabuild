'use client';

/**
 * Preview route for iterating on the Vibe Check request form.
 * The dialog opens on load; close it and use the button to reopen.
 * Not linked anywhere and not indexed (unlisted preview path).
 */

import { useLocale } from 'next-intl';
import VibeCheckRequest from '@/components/v2/VibeCheckRequest';

export default function VibeCheckFormPreview() {
  const locale = useLocale();
  const lang = locale === 'en' ? 'en' : 'nl';

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0a0b0e] p-6">
      <VibeCheckRequest lang={lang} source="preview" defaultOpen />
    </div>
  );
}
