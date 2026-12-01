'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import V2DirectHelp from './V2DirectHelp';
import { NoiseLayer } from './V2Atoms';
import { ColumnGuides, CornerMarks, Mono, SectionHead, VoltDot } from './Instrument';
import { CasesBackLink } from './CaseStudyShared';

type Lang = 'nl' | 'en';
type L = { nl: string; en: string };

const ease = [0.22, 1, 0.36, 1] as const;

/* ── Content ───────────────────────────────────────────────────────────── */

type Severity = 'critical' | 'high' | 'medium' | 'low';

const SEVERITY: Record<Severity, { label: L; cls: string }> = {
  critical: { label: { nl: 'Kritiek', en: 'Critical' }, cls: 'bg-[#ff4d3d] text-white' },
  high: { label: { nl: 'Hoog', en: 'High' }, cls: 'bg-[#ff9a3d] text-[#14181d]' },
  medium: { label: { nl: 'Middel', en: 'Medium' }, cls: 'bg-[#f5d94a] text-[#14181d]' },
  low: { label: { nl: 'Laag', en: 'Low' }, cls: 'bg-white/15 text-white/80' },
};

const SAMPLE_FINDINGS: { sev: Severity; title: L; ref: string }[] = [
  {
    sev: 'critical',
    title: { nl: 'Klantentabel leesbaar zonder login', en: 'Customer table readable without login' },
    ref: 'db.customers · row-level security off',
  },
  {
    sev: 'critical',
    title: { nl: 'Admin-route zonder authenticatie', en: 'Admin route without authentication' },
    ref: 'POST /api/admin/users',
  },
  {
    sev: 'high',
    title: { nl: 'Betaalde API-sleutel zichtbaar in de browser', en: 'Paid API key visible in the browser' },
    ref: 'bundle.js · sk-live-••••',
  },
  {
    sev: 'medium',
    title: { nl: 'Test en productie delen één database', en: 'Test and production share one database' },
    ref: 'env · DATABASE_URL',
  },
  {
    sev: 'low',
    title: { nl: '14 verouderde packages', en: '14 outdated packages' },
    ref: 'package.json',
  },
];

const CHECKS: { title: L; body: L; risk: L }[] = [
  {
    title: { nl: 'Wie kan je data lezen?', en: 'Who can read your data?' },
    body: {
      nl: 'AI-tools zetten databases vaak direct achter de app. Staan de toegangsregels niet goed, dan haalt iedereen met een browser alle rijen op.',
      en: 'AI tools often put the database right behind the app. If access rules are off, anyone with a browser can pull every row.',
    },
    risk: { nl: 'Datalek, AVG-melding', en: 'Data breach, GDPR notification' },
  },
  {
    title: { nl: 'Deuren zonder slot', en: 'Doors without locks' },
    body: {
      nl: 'Een login-scherm voorin zegt niets over de routes erachter. We testen elke route alsof we geen account hebben.',
      en: 'A login screen up front says nothing about the routes behind it. We test every route as if we had no account.',
    },
    risk: { nl: 'Ongeautoriseerde toegang', en: 'Unauthorised access' },
  },
  {
    title: { nl: 'Sleutels in de browser', en: 'Keys in the browser' },
    body: {
      nl: 'API-sleutels voor OpenAI, Stripe of je CRM belanden makkelijk in de frontend. Dan betaal jij de rekening van een ander.',
      en: 'API keys for OpenAI, Stripe or your CRM easily end up in the frontend. Then you pay someone else’s bill.',
    },
    risk: { nl: 'Misbruik, onverwachte kosten', en: 'Abuse, surprise costs' },
  },
  {
    title: { nl: 'Bestanden die openstaan', en: 'Files left open' },
    body: {
      nl: 'Uploads, ID-scans en exports in een publieke bucket zijn met één script te downloaden.',
      en: 'Uploads, ID scans and exports in a public bucket can be downloaded with one script.',
    },
    risk: { nl: 'Gevoelige documenten op straat', en: 'Sensitive documents exposed' },
  },
  {
    title: { nl: 'Testen op productie', en: 'Testing on production' },
    body: {
      nl: 'Als een AI-agent bij je live database kan, kan hij die ook leegmaken. We checken scheiding, back-ups en rechten.',
      en: 'If an AI agent can reach your live database, it can also wipe it. We check separation, backups and permissions.',
    },
    risk: { nl: 'Dataverlies, downtime', en: 'Data loss, downtime' },
  },
  {
    title: { nl: 'Afhankelijkheden en AI-features', en: 'Dependencies and AI features' },
    body: {
      nl: 'Verouderde packages met bekende lekken, en chatbots die zich via prompt injection laten ompraten om data prijs te geven.',
      en: 'Outdated packages with known holes, and chatbots that can be talked into leaking data through prompt injection.',
    },
    risk: { nl: 'Zero days, datalek via AI', en: 'Zero days, leaks via AI' },
  },
];

const INCIDENTS: { when: string; who: string; what: L; cause: L; href: string }[] = [
  {
    when: '2025',
    who: 'Lovable',
    what: {
      nl: 'Onderzoekers vonden gegenereerde apps waarvan de database zonder login uit te lezen én te wijzigen was. Geregistreerd als CVE-2025-48757.',
      en: 'Researchers found generated apps whose database could be read and modified without logging in. Registered as CVE-2025-48757.',
    },
    cause: { nl: 'Ontbrekende toegangsregels', en: 'Missing access rules' },
    href: 'https://mattpalmer.io/posts/2025/05/CVE-2025-48757/',
  },
  {
    when: '2025',
    who: 'Tea',
    what: {
      nl: 'Zo’n 72.000 afbeeldingen, waaronder 13.000 selfies en ID-foto’s, gelekt uit een opslag die zonder authenticatie openstond.',
      en: 'Around 72,000 images, including 13,000 selfies and ID photos, leaked from storage that was open without authentication.',
    },
    cause: { nl: 'Publieke opslag', en: 'Public storage' },
    href: 'https://therecord.media/tea-app-data-breach-stolen-ids-leaked',
  },
  {
    when: '2025',
    who: 'Base44',
    what: {
      nl: 'Met alleen een zichtbaar app-ID kon iedereen een account aanmaken in privé bedrijfsapps, langs SSO heen. Binnen 24 uur gedicht.',
      en: 'With only a visible app ID, anyone could create an account in private company apps, bypassing SSO. Patched within 24 hours.',
    },
    cause: { nl: 'Route zonder authenticatie', en: 'Unauthenticated route' },
    href: 'https://www.wiz.io/blog/critical-vulnerability-base44',
  },
  {
    when: '2025',
    who: 'Replit',
    what: {
      nl: 'Een AI-agent wiste tijdens een code freeze de productiedatabase van een SaaS-founder: 1.206 contacten weg.',
      en: 'During a code freeze, an AI agent wiped a SaaS founder’s production database: 1,206 contacts gone.',
    },
    cause: { nl: 'Geen scheiding test/productie', en: 'No test/production separation' },
    href: 'https://www.theregister.com/software/2025/07/21/vibe-coding-service-replit-deleted-production-database/719783',
  },
];

const STEPS: { index: string; title: L; meta: L; body: L; items: L[] }[] = [
  {
    index: '01',
    title: { nl: 'Vibe Check', en: 'Vibe Check' },
    meta: { nl: 'Vaste prijs · ±1 week', en: 'Fixed price · ±1 week' },
    body: {
      nl: 'Geautomatiseerde scan plus handmatige review door een security-architect. Alleen met jouw schriftelijke toestemming.',
      en: 'Automated scan plus manual review by a security architect. Only with your written permission.',
    },
    items: [
      { nl: 'Rapport in gewone taal, per risico', en: 'Plain-language report, per risk' },
      { nl: 'Rood / oranje / groen per onderdeel', en: 'Red / amber / green per area' },
      { nl: 'Concreet herstelplan met prioriteit', en: 'Concrete, prioritised fix plan' },
      { nl: '30 minuten bespreking met de makers', en: '30-minute walkthrough with the makers' },
    ],
  },
  {
    index: '02',
    title: { nl: 'Repareren of herbouwen', en: 'Fix or rebuild' },
    meta: { nl: 'Op basis van de check', en: 'Based on the check' },
    body: {
      nl: 'Soms is dichten genoeg. Soms is opnieuw bouwen goedkoper dan blijven plakken. Dat zeggen we eerlijk, en we doen het allebei.',
      en: 'Sometimes patching is enough. Sometimes rebuilding is cheaper than patching forever. We say so honestly, and we do both.',
    },
    items: [
      { nl: 'Lekken dichten in je bestaande app', en: 'Close the holes in your current app' },
      { nl: 'Of productieklaar herbouwen, zelfde idee', en: 'Or rebuild production-ready, same idea' },
      { nl: 'Jij blijft eigenaar van code en data', en: 'You keep ownership of code and data' },
    ],
  },
  {
    index: '03',
    title: { nl: 'Beschermlaag', en: 'Protection layer' },
    meta: { nl: 'Doorlopend', en: 'Ongoing' },
    body: {
      nl: 'Met AI worden lekken sneller gevonden en misbruikt. Een eenmalige check veroudert. Daarom een laag die blijft opletten.',
      en: 'AI makes holes faster to find and exploit. A one-off check goes stale. So: a layer that keeps watching.',
    },
    items: [
      { nl: 'Application firewall voor je app', en: 'Application firewall in front of your app' },
      { nl: 'Monitoring en alerts bij afwijkingen', en: 'Monitoring and alerts on anomalies' },
      { nl: 'Periodieke herscan en pentest', en: 'Periodic rescan and pentest' },
    ],
  },
];

const FAQ: { q: L; a: L }[] = [
  {
    q: { nl: 'Zijn jullie tegen vibe coding?', en: 'Are you against vibe coding?' },
    a: {
      nl: 'Nee. We bouwen zelf dagelijks met AI. Juist daarom weten we waar het misgaat. Experimenteren is goed; ongecontroleerd live zetten met klantdata niet.',
      en: 'No. We build with AI every day, which is exactly why we know where it breaks. Experimenting is good; shipping customer data unchecked is not.',
    },
  },
  {
    q: { nl: 'Moeten we daarna alles door jullie laten bouwen?', en: 'Do we have to let you build everything afterwards?' },
    a: {
      nl: 'Nee. Je krijgt een rapport en herstelplan waar je eigen team of een andere partij mee verder kan. Wil je dat wij het oppakken, dan kan dat ook.',
      en: 'No. You get a report and fix plan your own team or another party can act on. If you want us to pick it up, we can.',
    },
  },
  {
    q: { nl: 'Wat hebben jullie van ons nodig?', en: 'What do you need from us?' },
    a: {
      nl: 'Een link naar de app, een testaccount en schriftelijke toestemming om te testen. Toegang tot de code maakt de check grondiger, maar is niet verplicht.',
      en: 'A link to the app, a test account and written permission to test. Code access makes the check more thorough, but is not required.',
    },
  },
  {
    q: { nl: 'Met welke tools gebouwde apps checken jullie?', en: 'Which tools do you check apps from?' },
    a: {
      nl: 'Lovable, Bolt, Replit, v0, Base44, Cursor, Copilot, Claude Code of zelf geschreven. Het gaat om wat er live staat, niet om de tool.',
      en: 'Lovable, Bolt, Replit, v0, Base44, Cursor, Copilot, Claude Code or hand-written. What matters is what is live, not the tool.',
    },
  },
  {
    q: { nl: 'En als jullie niks vinden?', en: 'And if you find nothing?' },
    a: {
      nl: 'Dan heb je dat zwart op wit. Handig richting klanten, investeerders of je IT-afdeling.',
      en: 'Then you have it in writing. Useful for customers, investors or your IT department.',
    },
  },
];

/* ── Hero scan readout ─────────────────────────────────────────────────── */

function ScanReadout({ lang }: { lang: Lang }) {
  const reduce = useReducedMotion();
  const critical = SAMPLE_FINDINGS.filter((f) => f.sev === 'critical').length;

  return (
    <div className="relative overflow-hidden rounded-[4px] border border-white/12 bg-[#0d1015]/90 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8)]">
      <CornerMarks size={9} />
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <span className="flex items-center gap-2.5">
          <VoltDot />
          <Mono className="text-white/60">Vibe Check · {lang === 'en' ? 'sample report' : 'voorbeeldrapport'}</Mono>
        </span>
        <Mono className="text-white/30">app.example.com</Mono>
      </div>

      <div className="relative">
        {!reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 z-10 h-16 bg-gradient-to-b from-transparent via-bla-lime/[0.08] to-transparent"
            initial={{ top: '-20%' }}
            animate={{ top: ['-20%', '110%'] }}
            transition={{ duration: 2.4, ease: 'linear', repeat: Infinity, repeatDelay: 1.6 }}
          />
        )}
        <ul className="divide-y divide-white/[0.07]">
          {SAMPLE_FINDINGS.map((f, i) => (
            <motion.li
              key={f.ref}
              initial={reduce ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.5 + i * 0.22, ease }}
              className="flex items-start gap-3 px-4 py-3.5"
            >
              <span
                className={`mt-[1px] w-[64px] shrink-0 rounded-[2px] py-[3px] text-center font-mono text-[9.5px] uppercase tracking-[0.1em] ${SEVERITY[f.sev].cls}`}
              >
                {SEVERITY[f.sev].label[lang]}
              </span>
              <span className="min-w-0">
                <span className="block font-host text-[14px] leading-snug text-white/90">{f.title[lang]}</span>
                <span className="mt-1 block truncate font-mono text-[11px] text-white/35">{f.ref}</span>
              </span>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
        <Mono className="text-white/45">
          {SAMPLE_FINDINGS.length} {lang === 'en' ? 'findings' : 'bevindingen'} · {critical}{' '}
          {lang === 'en' ? 'critical' : 'kritiek'}
        </Mono>
        <Mono className="text-bla-lime/80">{lang === 'en' ? 'fix plan ready' : 'herstelplan klaar'}</Mono>
      </div>
    </div>
  );
}

/* ── Sections ──────────────────────────────────────────────────────────── */

function Hero({ lang }: { lang: Lang }) {
  return (
    <section className="relative overflow-hidden pt-28 md:pt-32">
      <NoiseLayer opacity={0.14} />
      <ColumnGuides />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-16 sm:px-8 md:px-10 md:pb-24">
        <CasesBackLink lang={lang} />

        <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2.5">
              <VoltDot />
              <Mono className="text-white/55">
                {lang === 'en' ? 'Security for AI-built apps' : 'Security voor AI-gebouwde apps'}
              </Mono>
            </span>
            <h1 className="mt-6 font-host text-[2.6rem] font-light leading-[0.98] tracking-[-0.035em] md:text-[4.5rem]">
              {lang === 'en' ? 'Built it yourself with AI?' : 'Even zelf gebouwd met AI?'}
              <br />
              <span className="font-medium text-bla-lime">
                {lang === 'en' ? 'We check if it leaks.' : 'Wij checken of het lekt.'}
              </span>
            </h1>
            <p className="mt-6 max-w-xl font-host text-base leading-relaxed text-white/65 md:text-lg">
              {lang === 'en'
                ? 'With Lovable, Bolt, Replit or Cursor you have a working app in an afternoon. What you don’t see: open databases, keys in the browser and doors without locks. We find them before someone else does — and tell you honestly whether a fix is enough.'
                : 'Met Lovable, Bolt, Replit of Cursor staat er in een middag een werkende app. Wat je niet ziet: open databases, sleutels in de browser en deuren zonder slot. Wij vinden ze voordat een ander dat doet — en zeggen eerlijk of repareren genoeg is.'}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <V2DirectHelp label={lang === 'en' ? 'Book a Vibe Check' : 'Plan een Vibe Check'} source="vibe-check-hero" />
              <a
                href="#wat-we-checken"
                className="inline-flex h-12 items-center gap-2 rounded-[3px] border border-white/15 px-5 font-host text-sm text-white transition-colors hover:border-white/40 hover:bg-white/5 md:h-[52px]"
              >
                {lang === 'en' ? 'What we check' : 'Wat we checken'}
                <ArrowDown aria-hidden className="h-4 w-4" />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
            className="lg:col-span-5"
          >
            <ScanReadout lang={lang} />
          </motion.div>
        </div>

        <dl className="mt-16 grid grid-cols-1 border-t border-white/10 sm:grid-cols-3 md:mt-20">
          {[
            {
              k: '45%',
              v: {
                nl: 'van AI-gegenereerde code bevatte een bekende kwetsbaarheid',
                en: 'of AI-generated code contained a known vulnerability',
              },
              src: { label: 'Veracode, 2025', href: 'https://www.veracode.com/blog/genai-code-security-report/' },
            },
            {
              k: lang === 'en' ? '±1 week' : '±1 week',
              v: { nl: 'van scan tot herstelplan', en: 'from scan to fix plan' },
            },
            {
              k: '0',
              v: {
                nl: 'vooroordelen over vibe coding. We doen het zelf ook.',
                en: 'prejudice against vibe coding. We do it too.',
              },
            },
          ].map((s) => (
            <div key={s.k} className="border-b border-white/10 py-6 sm:border-b-0 sm:border-r sm:pr-6 sm:last:border-r-0 md:py-8">
              <dt className="font-host text-4xl font-light tracking-[-0.03em] text-white md:text-5xl">{s.k}</dt>
              <dd className="mt-2 max-w-[30ch] font-host text-sm leading-relaxed text-white/55">
                {s.v[lang]}
                {s.src && (
                  <a
                    href={s.src.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-1.5 font-mono text-[11px] text-white/35 underline decoration-white/20 underline-offset-2 hover:text-white/70"
                  >
                    {s.src.label}
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Checks({ lang }: { lang: Lang }) {
  return (
    <section id="wat-we-checken" className="relative w-full bg-[#f1ede4] text-[#14181d]">
      <ColumnGuides tone="light" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="01"
          label={lang === 'en' ? 'What we check' : 'Wat we checken'}
          meta={`${String(CHECKS.length).padStart(2, '0')} ${lang === 'en' ? 'risk areas' : 'risicogebieden'}`}
          tone="light"
        />
        <div className="grid grid-cols-12 gap-x-6 gap-y-6 md:gap-x-10">
          <h2 className="col-span-12 font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:col-span-7 md:text-[4.25rem]">
            {lang === 'en' ? 'It works. ' : 'Het werkt. '}
            <span className="font-medium">{lang === 'en' ? 'But is it safe?' : 'Maar is het veilig?'}</span>
          </h2>
          <p className="col-span-12 max-w-md font-host text-base leading-relaxed text-[#14181d]/70 md:col-span-5 md:pt-10 md:text-lg">
            {lang === 'en'
              ? 'AI writes code that runs, not code that is secure by default. These are the six places where it goes wrong most often.'
              : 'AI schrijft code die draait, niet code die standaard veilig is. Dit zijn de zes plekken waar het het vaakst misgaat.'}
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-px overflow-hidden border border-[#14181d]/10 bg-[#14181d]/10 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
          {CHECKS.map((c, i) => (
            <motion.li
              key={c.title.nl}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08, ease }}
              className="flex flex-col bg-white p-6 md:p-7"
            >
              <Mono className="text-[#14181d]/35">{String(i + 1).padStart(2, '0')}</Mono>
              <h3 className="mt-5 font-host text-[1.35rem] font-medium leading-tight tracking-[-0.01em]">
                {c.title[lang]}
              </h3>
              <p className="mt-3 flex-1 font-host text-[15px] leading-relaxed text-[#14181d]/65">{c.body[lang]}</p>
              <div className="mt-6 flex items-center gap-2 border-t border-[#14181d]/10 pt-4">
                <span aria-hidden className="h-[6px] w-[6px] bg-[#ff4d3d]" />
                <Mono className="text-[#14181d]/55">{c.risk[lang]}</Mono>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Incidents({ lang }: { lang: Lang }) {
  return (
    <section className="relative w-full overflow-hidden bg-[#0a0b0e] text-white">
      <ColumnGuides />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="02"
          label={lang === 'en' ? 'It’s already happening' : 'Het gebeurt al'}
          meta={lang === 'en' ? 'public incidents · 2025' : 'publieke incidenten · 2025'}
        />
        <div className="grid grid-cols-12 gap-x-6 gap-y-6 md:gap-x-10">
          <h2 className="col-span-12 font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:col-span-8 md:text-[4.25rem]">
            {lang === 'en' ? 'Not theory. ' : 'Geen theorie. '}
            <span className="font-medium text-bla-lime">{lang === 'en' ? 'Headlines.' : 'Krantenkoppen.'}</span>
          </h2>
          <p className="col-span-12 max-w-md font-host text-base leading-relaxed text-white/60 md:col-span-4 md:pt-10 md:text-lg">
            {lang === 'en'
              ? 'Every one of these came down to something a check would have caught.'
              : 'Elk van deze gevallen kwam neer op iets wat een check had gevonden.'}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-2 md:gap-5">
          {INCIDENTS.map((inc, i) => (
            <motion.article
              key={inc.who}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: (i % 2) * 0.08, ease }}
              className="relative flex flex-col border border-white/10 bg-white/[0.02] p-6 md:p-7"
            >
              <CornerMarks size={8} />
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-host text-2xl font-medium tracking-[-0.01em]">{inc.who}</h3>
                <Mono className="text-white/35">{inc.when}</Mono>
              </div>
              <p className="mt-4 flex-1 font-host text-[15px] leading-relaxed text-white/65">{inc.what[lang]}</p>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="h-[6px] w-[6px] bg-[#ff4d3d]" />
                  <Mono className="text-white/55">{inc.cause[lang]}</Mono>
                </span>
                <a
                  href={inc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-white/40 transition-colors hover:text-bla-lime"
                >
                  {lang === 'en' ? 'Source' : 'Bron'}
                  <ArrowUpRight aria-hidden className="h-3 w-3" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Steps({ lang }: { lang: Lang }) {
  return (
    <section className="relative w-full bg-[#f8f6f0] text-[#14181d]">
      <ColumnGuides tone="light" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="03"
          label={lang === 'en' ? 'How it works' : 'Zo werkt het'}
          meta={lang === 'en' ? 'check · fix · protect' : 'checken · fixen · beschermen'}
          tone="light"
        />
        <h2 className="max-w-4xl font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:text-[4.25rem]">
          {lang === 'en' ? 'Start small. ' : 'Klein beginnen. '}
          <span className="font-medium">{lang === 'en' ? 'Decide with facts.' : 'Beslissen op feiten.'}</span>
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-4 md:mt-16 lg:grid-cols-3 lg:gap-5">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: i * 0.1, ease }}
              className={`relative flex flex-col border p-6 md:p-8 ${
                i === 0 ? 'border-[#14181d] bg-[#14181d] text-white' : 'border-[#14181d]/12 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <Mono className={i === 0 ? 'text-bla-lime' : 'text-[#14181d]/40'}>{s.index}</Mono>
                <Mono className={i === 0 ? 'text-white/50' : 'text-[#14181d]/45'}>{s.meta[lang]}</Mono>
              </div>
              <h3 className="mt-8 font-host text-[1.75rem] font-medium leading-tight tracking-[-0.015em]">
                {s.title[lang]}
              </h3>
              <p className={`mt-3 font-host text-[15px] leading-relaxed ${i === 0 ? 'text-white/65' : 'text-[#14181d]/65'}`}>
                {s.body[lang]}
              </p>
              <ul className={`mt-6 space-y-2.5 border-t pt-5 ${i === 0 ? 'border-white/10' : 'border-[#14181d]/10'}`}>
                {s.items.map((it) => (
                  <li key={it.nl} className="flex items-start gap-3 font-host text-[14px] leading-snug">
                    <span aria-hidden className={`mt-[6px] h-[5px] w-[5px] shrink-0 ${i === 0 ? 'bg-bla-lime' : 'bg-[#14181d]/40'}`} />
                    <span className={i === 0 ? 'text-white/85' : 'text-[#14181d]/80'}>{it[lang]}</span>
                  </li>
                ))}
              </ul>
              {i === 0 && (
                <div className="mt-8">
                  <V2DirectHelp
                    label={lang === 'en' ? 'Book a Vibe Check' : 'Plan een Vibe Check'}
                    source="vibe-check-steps"
                    fullWidth
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-4 border border-[#14181d]/12 bg-white p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="max-w-2xl">
            <Mono className="text-[#14181d]/45">{lang === 'en' ? 'For teams' : 'Voor teams'}</Mono>
            <p className="mt-3 font-host text-lg leading-snug md:text-xl">
              <span className="font-medium">{lang === 'en' ? 'Building safely yourself. ' : 'Veilig zelf bouwen. '}</span>
              {lang === 'en'
                ? 'Ground rules, a vetted stack and a review moment before anything goes live — so your team can keep experimenting.'
                : 'Spelregels, een vaste stack en een review-moment voordat iets live gaat — zodat je team mag blijven experimenteren.'}
            </p>
          </div>
          <V2DirectHelp variant="outline" tone="light" align="right" source="vibe-check-teams" />
        </div>
      </div>
    </section>
  );
}

function Who({ lang }: { lang: Lang }) {
  return (
    <section className="relative w-full overflow-hidden bg-[#f1ede4] text-[#14181d]">
      <ColumnGuides tone="light" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="04"
          label={lang === 'en' ? 'Who checks' : 'Wie checkt'}
          meta={lang === 'en' ? 'builders who break things' : 'bouwers die breken'}
          tone="light"
        />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:text-[4.25rem]">
              {lang === 'en' ? 'We build it. ' : 'Wij bouwen het. '}
              <span className="font-medium">{lang === 'en' ? 'So we know where it breaks.' : 'Dus we weten waar het breekt.'}</span>
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden border border-[#14181d]/10 bg-[#14181d]/10 sm:grid-cols-3">
              {[
                {
                  who: { nl: 'Pentestbureau', en: 'Pentest firm' },
                  does: { nl: 'Vertelt wat er lek is.', en: 'Tells you what leaks.' },
                },
                {
                  who: { nl: 'Bouwbureau', en: 'Dev agency' },
                  does: { nl: 'Bouwt het opnieuw.', en: 'Rebuilds it.' },
                },
                {
                  who: { nl: 'blablabuild', en: 'blablabuild' },
                  does: {
                    nl: 'Vindt het lek, zegt eerlijk wat slim is, en lost het op.',
                    en: 'Finds the leak, says honestly what’s smart, and fixes it.',
                  },
                  accent: true,
                },
              ].map((c) => (
                <div key={c.who.nl} className={`p-5 md:p-6 ${c.accent ? 'bg-[#14181d] text-white' : 'bg-white'}`}>
                  <Mono className={c.accent ? 'text-bla-lime' : 'text-[#14181d]/45'}>{c.who[lang]}</Mono>
                  <p className={`mt-3 font-host text-[15px] leading-snug ${c.accent ? 'text-white/85' : 'text-[#14181d]/70'}`}>
                    {c.does[lang]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <article className="relative flex gap-5 border border-[#14181d]/12 bg-white p-5 md:p-6">
              <div className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden bg-[#14181d]/8 md:w-32">
                <Image
                  src="/img/jesse-profile.png"
                  alt="Jesse Sander"
                  fill
                  className="object-cover object-top"
                  sizes="128px"
                />
              </div>
              <div className="min-w-0">
                <Mono className="text-[#14181d]/45">{lang === 'en' ? 'Security lead' : 'Security lead'}</Mono>
                <h3 className="mt-2 font-host text-xl font-medium">Jesse Sander</h3>
                <p className="mt-1 font-host text-[13px] text-[#14181d]/50">
                  {lang === 'en' ? 'Software architect · cloud & security' : 'Software architect · cloud & security'}
                </p>
                <p className="mt-4 font-host text-[14px] leading-relaxed text-[#14181d]/70">
                  {lang === 'en'
                    ? 'Experienced architect with deep knowledge of cloud, security and AI. Leads every Vibe Check personally.'
                    : 'Ervaren architect met brede kennis van cloud, security en AI. Doet elke Vibe Check persoonlijk.'}
                </p>
              </div>
            </article>
            <p className="mt-5 font-host text-[15px] leading-relaxed text-[#14181d]/65">
              {lang === 'en'
                ? 'Together with the founders, who translate findings into business decisions: fix, rebuild, or leave it.'
                : 'Samen met de founders, die bevindingen vertalen naar zakelijke keuzes: repareren, herbouwen of laten zo.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="relative w-full bg-[#f8f6f0] text-[#14181d]">
      <ColumnGuides tone="light" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="05"
          label={lang === 'en' ? 'Questions' : 'Vragen'}
          meta={`${String(FAQ.length).padStart(2, '0')} ${lang === 'en' ? 'answers' : 'antwoorden'}`}
          tone="light"
        />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <h2 className="font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:text-[4.25rem] lg:col-span-4">
            {lang === 'en' ? 'Fair ' : 'Terechte '}
            <span className="font-medium">{lang === 'en' ? 'questions.' : 'vragen.'}</span>
          </h2>
          <ol className="border-t border-[#14181d]/12 lg:col-span-8">
            {FAQ.map((f, i) => {
              const isOpen = open === i;
              const id = `vibe-faq-${i}`;
              return (
                <li key={f.q.nl} className="border-b border-[#14181d]/12">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={id}
                    className="flex w-full items-center gap-5 py-6 text-left"
                  >
                    <Mono className={`w-8 shrink-0 ${isOpen ? 'text-[#14181d]' : 'text-[#14181d]/40'}`}>
                      {String(i + 1).padStart(2, '0')}
                    </Mono>
                    <span className="flex-1 font-host text-lg font-light leading-snug md:text-[1.5rem]">{f.q[lang]}</span>
                    <span
                      aria-hidden
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-[2px] border transition-colors ${
                        isOpen ? 'border-[#14181d] bg-[#14181d] text-bla-lime' : 'border-[#14181d]/20 text-[#14181d]/60'
                      }`}
                    >
                      <span className="relative block h-3 w-3">
                        <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
                        <span
                          className={`absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current transition-transform duration-300 ${
                            isOpen ? 'scale-y-0' : 'scale-y-100'
                          }`}
                        />
                      </span>
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-6 pl-[3.25rem] font-host text-base leading-relaxed text-[#14181d]/70">
                          {f.a[lang]}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function VibeCheck({ lang }: { lang: Lang }) {
  return (
    <>
      <Hero lang={lang} />
      <Checks lang={lang} />
      <Incidents lang={lang} />
      <Steps lang={lang} />
      <Who lang={lang} />
      <Faq lang={lang} />
    </>
  );
}
