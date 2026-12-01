'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ColumnGuides, CornerMarks, Mono, VoltDot } from './Instrument';

/** `href` is locale-less (e.g. `/vibe-check`); the `/en` prefix is added here. */
export default function V2VibeCheckTeaser({ href: path }: { href: string }) {
  const lang = useLocale() === 'en' ? 'en' : 'nl';
  const href = lang === 'en' ? `/en${path}` : path;

  return (
    <section className="relative w-full overflow-hidden bg-[#0a0b0e] text-white">
      <ColumnGuides />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-12 sm:px-8 md:px-10 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            href={href}
            className="group relative flex flex-col gap-6 border border-white/12 bg-white/[0.02] p-6 transition-colors hover:border-bla-lime/50 hover:bg-white/[0.04] md:flex-row md:items-center md:justify-between md:p-8"
          >
            <CornerMarks size={9} />
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2.5">
                <VoltDot />
                <Mono className="text-white/50">
                  {lang === 'en' ? 'Specialism · Vibe Check' : 'Specialisme · Vibe Check'}
                </Mono>
              </span>
              <p className="mt-4 font-host text-2xl font-light leading-tight tracking-[-0.02em] md:text-[2rem]">
                {lang === 'en' ? 'Built something yourself with AI? ' : 'Even zelf iets gebouwd met AI? '}
                <span className="font-medium text-bla-lime">
                  {lang === 'en' ? 'We check if it leaks.' : 'Wij checken of het lekt.'}
                </span>
              </p>
              <p className="mt-3 font-host text-[15px] leading-relaxed text-white/55">
                {lang === 'en'
                  ? 'Security check for apps made with Lovable, Bolt, Replit or Cursor. Report, fix plan and honest advice.'
                  : 'Security-check voor apps gemaakt met Lovable, Bolt, Replit of Cursor. Rapport, herstelplan en eerlijk advies.'}
              </p>
            </div>
            <span className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-[3px] bg-bla-lime px-5 font-host text-sm font-medium text-[#14181d] md:self-auto">
              {lang === 'en' ? 'View the Vibe Check' : 'Bekijk de Vibe Check'}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
