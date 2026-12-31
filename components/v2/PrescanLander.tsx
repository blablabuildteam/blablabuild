import type { ReactNode } from 'react';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import { BlablaLogo } from '@/components/ui/BlablaLogo';
import TwoSides, { type BackSide } from '@/components/v2/TwoSides';
import VibeCheckRequest from '@/components/v2/VibeCheckRequest';

/**
 * Google Ads lander. One question: which domain may we look at?
 * Lime opens and closes the page; in between, evidence instead of claims.
 * No navigation on purpose. The full story lives on /vibe-check.
 */

export const HEADLINES: Record<'algemeen' | 'ai' | 'pentest', { title: string; sub: string; back: BackSide }> = {
  algemeen: {
    title: 'Lekt jouw app of website data?',
    sub: 'Aan de voorkant zie je het niet. Vul je domein in, dan kijken wij gratis van buitenaf en bespreken we de uitkomst met je.',
    back: 'tabel',
  },
  ai: {
    title: 'Gebouwd met AI. Ook veilig?',
    sub: 'Lovable, Bolt, Cursor of Claude Code: het werkt snel, maar er blijft ook snel iets openstaan. Wij kijken er gratis naar.',
    back: 'sleutel',
  },
  pentest: {
    title: 'Weten of je een pentest nodig hebt?',
    sub: 'Begin met een gratis pre-scan. Wij kijken van buitenaf naar je app of website en zeggen eerlijk of verder testen zin heeft.',
    back: 'rapport',
  },
};

export type AdVariant = keyof typeof HEADLINES;

const CLIENTS = [
  ['heineken', 'Heineken', 76],
  ['adidas', 'Adidas', 52],
  ['eneco', 'Eneco', 70],
  ['bitvavo', 'Bitvavo', 80],
  ['rabobank', 'Rabobank', 84],
] as const;

const code = 'font-mono text-[14px] leading-[1.9] sm:text-[15px]';

const FINDINGS: { title: string; body: string; proof: ReactNode }[] = [
  {
    title: 'Een database die voor iedereen openstaat',
    body: 'Je site vraagt om een login. De database erachter soms niet.',
    proof: (
      <div className={code}>
        <p className="text-white/65">Vraag alle klanten op, zonder in te loggen</p>
        <p className="mt-1 text-white">
          Antwoord: <span className="bg-[#ff4d3d] px-1.5 py-0.5 text-bla-dark">1.284 klanten</span>
        </p>
      </div>
    ),
  },
  {
    title: 'Sleutels die in de browser staan',
    body: 'Wie de code van je pagina opent, leest mee. En kan op jouw kosten verder.',
    proof: (
      <div className={code}>
        <p className="text-white/65">app.js, regel 212</p>
        <p className="mt-1 break-all text-white">
          apiKey: <span className="bg-[#ff4d3d] px-1.5 py-0.5 text-bla-dark">&quot;sk_live_VOORBEELD&quot;</span>
        </p>
      </div>
    ),
  },
  {
    title: 'Software met een bekend lek',
    body: 'Lekken in oude versies zijn openbaar. Aanvallers zoeken er automatisch op.',
    proof: (
      <div className={code}>
        <p className="text-white/65">Webserver</p>
        <p className="mt-1 text-white">
          Drie jaar oud, <span className="bg-[#ffc46b] px-1.5 py-0.5 text-bla-dark">update beschikbaar</span>
        </p>
      </div>
    ),
  },
  {
    title: 'Instellingen die niemand heeft aangezet',
    body: 'Kleine dingen, zoals een verlopen certificaat of een ontbrekende beveiligingsregel.',
    proof: (
      <div className={code}>
        <p className="text-white/65">Certificaat in orde</p>
        <p className="mt-1 text-white">
          Bescherming tegen vreemde scripts: <span className="bg-[#ffc46b] px-1.5 py-0.5 text-bla-dark">uit</span>
        </p>
      </div>
    ),
  },
];

const STEPS = [
  { n: '2 minuten', t: 'Jij geeft akkoord', d: 'Domein invullen en aanvinken wat we mogen. Zonder jouw akkoord scannen we niets.' },
  { n: '± 2 werkdagen', t: 'Wij kijken van buitenaf', d: 'We loggen niet in, veranderen niets en belasten je site niet. Gegevens bewaren we niet.' },
  { n: '30 minuten', t: 'We bespreken het samen', d: 'Wat we zagen, wat het betekent en wat eerst moet. In gewone taal.' },
];

const FAQ = [
  {
    q: 'Is het echt gratis?',
    a: 'Ja, de scan en het gesprek van 30 minuten. Wil je daarna een volledige Vibe Check, waarbij we ook achter de inlog en in de code kijken, dan kost die vanaf €4.000 excl. btw. Je zit nergens aan vast.',
  },
  { q: 'Merken onze gebruikers er iets van?', a: 'Nee. We bekijken alleen wat iedere bezoeker kan zien.' },
  {
    q: 'Is een pre-scan hetzelfde als een pentest?',
    a: 'Nee. Een pre-scan laat zien of er van buitenaf iets openstaat. Vinden we niets, dan is dat een goed teken, maar geen garantie dat alles veilig is.',
  },
  { q: 'Kan het ook voor een gewone website, zonder AI?', a: 'Ja. Het gaat om wat er live staat, niet om hoe het is gemaakt.' },
];

const wrap = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12';
const h2 = 'text-balance font-host text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[2.75rem] lg:text-[3.25rem]';

export default function PrescanLander({ variant }: { variant: AdVariant }) {
  const copy = HEADLINES[variant];
  const source = `ads-prescan-${variant}`;

  return (
    <div className="min-h-screen w-full bg-bla-lime text-bla-dark">
      <header className={`${wrap} flex h-16 items-center lg:h-20`}>
        <span className="flex items-center gap-2 font-sans text-[22px] leading-none tracking-[-0.03em]">
          <BlablaLogo className="h-[24px] w-[24px] rounded-[5px] ring-1 ring-bla-dark" />
          <span>
            blabla<span className="font-bold">build</span>
          </span>
        </span>
      </header>

      <main>
        <section className={`${wrap} grid items-center gap-x-14 gap-y-12 pb-14 pt-6 lg:min-h-[calc(min(100svh,860px)-176px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:pb-20 lg:pt-4`}>
          <div className="min-w-0">
            <p className="mb-5 inline-block rounded-[3px] bg-bla-dark px-3 py-1.5 font-host text-[16px] font-medium text-bla-lime">Gratis pre-scan</p>
            <h1 className="text-balance font-host text-[clamp(2.75rem,4.9vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">{copy.title}</h1>
            <p className="mt-5 max-w-[34rem] font-host text-[18px] [text-wrap:pretty] leading-relaxed text-bla-dark/85 lg:text-[19px]">{copy.sub}</p>
            <div className="mt-8">
              <VibeCheckRequest lang="nl" source={`${source}-hero`} path="prescan" trigger="domain" label="Start gratis pre-scan" compact onLime />
            </div>
            <p className="font-host text-[15px] text-bla-dark/80">Kost niets en je zit nergens aan vast. We scannen pas na jouw akkoord.</p>
          </div>
          <TwoSides back={copy.back} />
        </section>

        <section className="bg-bla-dark text-white">
          <div className={`${wrap} flex flex-wrap items-center gap-x-10 gap-y-5 pt-9`}>
            <p className="w-full font-host text-[15px] text-white/70 sm:w-auto">Onze founders werkten voor</p>
            {CLIENTS.map(([file, name, w]) => (
              <Image key={file} src={`/profile-brand-logos/${file}.png`} alt={name} width={w} height={26} className="h-6 w-auto object-contain brightness-0 invert" />
            ))}
          </div>

          <div className={`${wrap} py-16 lg:py-28`}>
            <h2 className={`${h2} max-w-[17ch]`}>Een lek is vaak gewoon een deur die openstaat</h2>
            <p className="mt-5 max-w-[36rem] font-host text-[17px] leading-relaxed text-white/75">Hier kijken we naar in de gratis pre-scan. De voorbeelden zijn verzonnen, de fouten niet.</p>
            <ul className="mt-12 lg:mt-16">
              {FINDINGS.map((f) => (
                <li key={f.title} className="grid gap-x-14 gap-y-6 border-t border-white/15 py-8 lg:grid-cols-2 lg:py-10">
                  <div className="min-w-0">
                    <h3 className="text-balance font-host text-[1.5rem] font-medium leading-[1.15] tracking-[-0.02em] lg:text-[1.9rem]">{f.title}</h3>
                    <p className="mt-3 max-w-[30rem] font-host text-[17px] leading-relaxed text-white/70">{f.body}</p>
                  </div>
                  <div className="min-w-0 self-center rounded-[6px] bg-black/35 px-5 py-4 lg:px-7 lg:py-6">{f.proof}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-white">
          <div className={`${wrap} py-16 lg:py-28`}>
            <h2 className={h2}>Zo werkt de gratis pre-scan</h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8 lg:mt-16">
              {STEPS.map((s) => (
                <li key={s.t} className="min-w-0">
                  <p className="font-host text-[2.1rem] font-semibold leading-none tracking-[-0.035em] md:text-[1.75rem] lg:text-[2.6rem]">{s.n}</p>
                  <h3 className="mt-5 border-t-2 border-bla-dark pt-4 font-host text-[19px] font-medium">{s.t}</h3>
                  <p className="mt-2 max-w-[24rem] font-host text-[17px] leading-relaxed text-bla-dark/75">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-bla-dark text-white">
          <div className={`${wrap} grid gap-x-14 gap-y-8 py-16 lg:grid-cols-2 lg:py-24`}>
            <h2 className={`${h2} max-w-[13ch]`}>Je praat met iemand die het zelf doet</h2>
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                <Image src="/img/jesse-profile.png" alt="Jesse Sander" width={160} height={160} className="h-20 w-20 shrink-0 rounded-[6px] object-cover object-[50%_25%]" />
                <div>
                  <p className="font-host text-[19px] font-medium">Jesse Sander</p>
                  <p className="font-host text-[16px] text-white/70">Security lead</p>
                </div>
              </div>
              <p className="mt-6 max-w-[34rem] font-host text-[18px] leading-relaxed text-white/80">
                Jesse heeft brede kennis van cloud, software en AI en doet elke Vibe Check persoonlijk. Is er iets gevonden, dan hoor je wat het betekent voor je bedrijf. Je kunt het zelf oplossen, of door ons laten doen.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-28`}>
            <h2 className={h2}>Goed om te weten</h2>
            <div>
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0} className="group border-t border-bla-dark/20 last:border-b">
                  <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-4 py-4 font-host text-[19px] font-medium leading-snug focus-visible:outline focus-visible:outline-2 focus-visible:outline-bla-dark [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus aria-hidden className="h-6 w-6 shrink-0 transition-transform group-open:rotate-45 motion-reduce:transition-none" />
                  </summary>
                  <p className="max-w-[38rem] pb-7 font-host text-[17px] leading-relaxed text-bla-dark/80">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={`${wrap} grid gap-x-14 gap-y-8 py-16 lg:grid-cols-2 lg:items-end lg:py-28`}>
          <h2 className="max-w-[12ch] text-balance font-host text-[2.6rem] font-semibold leading-[1] tracking-[-0.04em] sm:text-[3.5rem] lg:text-[4.5rem]">Kijk gratis of er iets openstaat</h2>
          <div className="min-w-0">
            <VibeCheckRequest lang="nl" source={`${source}-slot`} path="prescan" trigger="domain" label="Start gratis pre-scan" compact onLime />
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3 font-host text-[16px]">
              Liever eerst overleggen?
              <VibeCheckRequest lang="nl" source={`${source}-call`} path="call" size="sm" variant="secondary" onLime />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-bla-dark/20">
        <div className={`${wrap} flex flex-wrap gap-x-8 gap-y-2 py-6 font-host text-[15px]`}>
          <span>blablabuild</span>
          <a href="mailto:team@blablabuild.com" className="underline-offset-4 hover:underline">team@blablabuild.com</a>
          <a href="/privacy" target="_blank" className="underline-offset-4 hover:underline">Privacy</a>
        </div>
      </footer>
    </div>
  );
}
