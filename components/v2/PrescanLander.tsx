import type { ReactNode } from 'react';
import Image from 'next/image';
import { Check, Plus, X } from 'lucide-react';
import { BlablaLogo } from '@/components/ui/BlablaLogo';
import VibeCheckRequest from '@/components/v2/VibeCheckRequest';

/**
 * One page, one question: which domain may we look at?
 * Deliberately without navigation, sources or animation. Everything here is about the free
 * pre-scan; the full story lives on /vibe-check.
 */

export const HEADLINES = {
  algemeen: {
    title: 'Lekt jouw app data?',
    sub: 'Vul je domein in. Wij kijken van buitenaf mee en bespreken de uitkomst met je.',
  },
  ai: {
    title: 'Gebouwd met AI. Ook veilig?',
    sub: 'Lovable, Bolt, Cursor of Claude Code: vul je domein in. Wij kijken van buitenaf of er iets openstaat.',
  },
  pentest: {
    title: 'Weten of je een pentest nodig hebt?',
    sub: 'Begin met een gratis pre-scan. Wij kijken van buitenaf naar je app en zeggen eerlijk of verder testen zin heeft.',
  },
} as const;

export type AdVariant = keyof typeof HEADLINES;

const STEPS = [
  { t: 'Jij geeft toestemming', d: 'Domein invullen en aanvinken wat we mogen. Zonder jouw akkoord scannen we niets.' },
  { t: 'Wij kijken van buitenaf', d: 'Binnen ongeveer twee werkdagen, zonder in te loggen of iets te veranderen.' },
  { t: 'We bespreken het samen', d: '30 minuten online: wat we zagen, wat het betekent en wat eerst moet.' },
];

const WE_CHECK = [
  'Databases die voor iedereen openstaan',
  'Sleutels en wachtwoorden in je browsercode',
  'Verouderde software met bekende lekken',
  'Certificaat en beveiligingsinstellingen',
];

const WE_DONT = [
  'Inloggen of wachtwoorden proberen',
  'Gegevens wijzigen, bewaren of delen',
  'Je app belasten of platleggen',
];

const FAQ = [
  {
    q: 'Is het echt gratis?',
    a: 'Ja, de scan en het gesprek van 30 minuten. Wil je daarna een volledige Vibe Check, waarbij we ook achter de inlog en in de code kijken, dan kost die vanaf €4.000 excl. btw. Je zit nergens aan vast.',
  },
  {
    q: 'Merken onze gebruikers er iets van?',
    a: 'Nee. We bekijken alleen wat iedere bezoeker kan zien en belasten je app niet.',
  },
  {
    q: 'Is een pre-scan hetzelfde als een pentest?',
    a: 'Nee. Een pre-scan laat zien of er van buitenaf iets openstaat. Vinden we niets, dan is dat een goed teken, maar geen garantie dat je app veilig is.',
  },
  {
    q: 'Kan het ook als onze app niet met AI is gebouwd?',
    a: 'Ja. Het gaat om wat er live staat, niet om hoe het is gemaakt.',
  },
];

const wrap = 'mx-auto w-full max-w-[1080px] px-5 sm:px-8';
const h2 = 'font-host text-[1.9rem] font-medium leading-[1.08] tracking-[-0.025em] md:text-[2.6rem]';

function List({ title, items, icon }: { title: string; items: string[]; icon: ReactNode }) {
  return (
    <div>
      <h3 className="font-host text-lg font-medium">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 font-host text-base leading-snug text-[#14181d]/75">
            <span className="mt-[3px] shrink-0">{icon}</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PrescanLander({ variant }: { variant: AdVariant }) {
  const copy = HEADLINES[variant];
  const source = `ads-prescan-${variant}`;

  return (
    <div className="min-h-screen w-full bg-[#0a0b0e] text-white">
      <header className={`${wrap} flex h-16 items-center justify-between md:h-20`}>
        <span className="flex items-center gap-2">
          <BlablaLogo className="h-[22px] w-[22px]" />
          <span className="font-sans text-[20.5px] leading-none tracking-[-0.03em]">
            <span className="font-light text-white/70">blabla</span>
            <span className="font-bold">build</span>
          </span>
        </span>
      </header>

      <main>
        <section className={`${wrap} grid items-center gap-12 pb-16 pt-8 md:pb-24 md:pt-14 lg:grid-cols-[1fr_320px] lg:gap-16`}>
          <div>
            <h1 className="max-w-[14ch] text-balance font-host text-[2.6rem] font-medium leading-[1] tracking-[-0.035em] md:text-[4.25rem]">
              {copy.title}
            </h1>
            <p className="mt-5 max-w-lg font-host text-lg leading-relaxed text-white/75">{copy.sub}</p>
            <div className="mt-8">
              <VibeCheckRequest lang="nl" source={`${source}-hero`} path="prescan" trigger="domain" label="Vraag pre-scan aan" compact />
            </div>
            <p className="font-host text-[15px] text-white/60">Gratis, zonder verplichtingen. We scannen pas na jouw akkoord.</p>
          </div>

          <figure className="flex items-center gap-4 lg:block">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[3px] bg-[#14181d] lg:h-auto lg:w-full lg:aspect-[4/5]">
              <Image
                src="/img/jesse-profile.png"
                alt="Jesse Sander"
                fill
                priority
                className="object-cover object-[50%_30%]"
                sizes="(min-width: 1024px) 320px, 80px"
              />
            </div>
            <figcaption className="font-host lg:mt-4">
              <span className="block text-base font-medium">Jesse Sander</span>
              <span className="block text-[15px] leading-snug text-white/60">Security lead, gespecialiseerd in cloud en AI</span>
            </figcaption>
          </figure>
        </section>

        <section className="bg-[#f8f6f0] text-[#14181d]">
          <div className={`${wrap} py-16 md:py-24`}>
            <h2 className={h2}>Zo werkt het</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {STEPS.map((s, i) => (
                <li key={s.t} className="border-t border-[#14181d]/20 pt-5">
                  <h3 className="font-host text-lg font-medium">
                    {i + 1}. {s.t}
                  </h3>
                  <p className="mt-2 font-host text-base leading-relaxed text-[#14181d]/70">{s.d}</p>
                </li>
              ))}
            </ol>

            <div className="mt-16 grid gap-10 bg-white p-6 md:mt-20 md:grid-cols-2 md:p-10">
              <List title="Hier kijken we naar" items={WE_CHECK} icon={<Check aria-hidden className="h-[18px] w-[18px] text-[#14181d]" />} />
              <List title="Dit doen we niet" items={WE_DONT} icon={<X aria-hidden className="h-[18px] w-[18px] text-[#14181d]/45" />} />
            </div>
          </div>
        </section>

        <section className="bg-white text-[#14181d]">
          <div className={`${wrap} grid gap-8 py-16 md:py-24 lg:grid-cols-[1fr_2fr]`}>
            <h2 className={h2}>Goed om te weten</h2>
            <div className="border-t border-[#14181d]/15">
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-[#14181d]/15">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-host text-lg leading-snug [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus aria-hidden className="h-5 w-5 shrink-0 text-[#14181d]/50 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-xl pb-6 font-host text-base leading-relaxed text-[#14181d]/70">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={`${wrap} py-16 md:py-24`}>
          <h2 className={h2}>Welk domein mogen we bekijken?</h2>
          <div className="mt-7">
            <VibeCheckRequest lang="nl" source={`${source}-slot`} path="prescan" trigger="domain" label="Vraag pre-scan aan" compact />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3 font-host text-[15px] text-white/60">
            Liever eerst even overleggen?
            <VibeCheckRequest lang="nl" source={`${source}-call`} path="call" size="sm" variant="secondary" />
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className={`${wrap} flex flex-wrap gap-x-6 gap-y-2 py-6 font-host text-[14px] text-white/55`}>
          <span>blablabuild</span>
          <a href="mailto:team@blablabuild.com" className="hover:text-white">team@blablabuild.com</a>
          <a href="/privacy" target="_blank" className="hover:text-white">Privacy</a>
        </div>
      </footer>
    </div>
  );
}
