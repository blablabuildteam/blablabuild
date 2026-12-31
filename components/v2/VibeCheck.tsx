'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import VibeCheckRequest from './VibeCheckRequest';
import { NoiseLayer } from './V2Atoms';
import { ColumnGuides, CornerMarks, Mono, SectionHead, VoltDot } from './Instrument';
import { CasesBackLink } from './CaseStudyShared';

type Lang = 'nl' | 'en';
type L = { nl: string; en: string };

const ease = [0.22, 1, 0.36, 1] as const;

const VIBE_CHECK_PRICE: L = { nl: 'Vanaf €4.000', en: 'From €4,000' };

const SOURCES = {
  ibm: 'https://www.ibm.com/reports/data-breach',
  veracode: 'https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk/',
  gdpr: 'https://gdpr-info.eu/art-83-gdpr/',
  wired:
    'https://www.wired.com/story/thousands-of-vibe-coded-apps-expose-corporate-and-personal-data-on-the-open-web/',
};

/* ── Content ───────────────────────────────────────────────────────────── */

type Verdict = 'yes' | 'partly' | 'no';

const VERDICT: Record<Verdict, { label: L; cls: string }> = {
  yes: { label: { nl: 'Vibe Check vindt dit', en: 'A Vibe Check finds this' }, cls: 'bg-bla-lime text-bla-dark' },
  partly: { label: { nl: 'Deels', en: 'Partly' }, cls: 'bg-[#14181d]/10 text-[#14181d]' },
  no: { label: { nl: 'Buiten een Vibe Check', en: 'Outside a Vibe Check' }, cls: 'border border-[#14181d]/20 text-[#14181d]/60' },
};

/**
 * Publicly reported incidents. Only facts the company, authorities or major
 * outlets reported; damage figures only when officially stated. Logos live in
 * /public/img/incidents, shown in one neutral colour so they never read as
 * client logos. Albert Heijn, Odido and PHP come from Simple Icons
 * (simpleicons.org); Zenchef's from zenchef.com.
 */
const INCIDENTS: {
  company: string;
  monogram: string;
  logo?: string;
  /** Logo already spells the name, so the name text is only for screen readers. */
  wordmark?: boolean;
  date: L;
  what: L;
  impact: L;
  causes: L[];
  verdict: Verdict;
  verdictNote: L;
  source: { label: string; href: string };
}[] = [
  {
    company: 'Zenchef',
    monogram: 'Z',
    logo: '/img/incidents/zenchef.svg',
    wordmark: true,
    date: { nl: 'dec 2026', en: 'Dec 2026' },
    what: {
      nl: 'Reserveringsgegevens van restaurantgasten uit een oud reserveringsplatform kwamen bij criminelen terecht. Gasten kregen via WhatsApp een verzoek om €200 aanbetaling, mét hun echte reservering erin.',
      en: 'Reservation data of restaurant guests from a legacy booking platform ended up with criminals. Guests got a WhatsApp request for a €200 deposit, including their real booking details.',
    },
    impact: {
      nl: 'Gasten betaalden aan oplichters · omvang nog in onderzoek',
      en: 'Guests paid scammers · scope still under investigation',
    },
    causes: [
      { nl: 'Oud systeem', en: 'Legacy system' },
      { nl: 'Leverancier', en: 'Supplier' },
    ],
    verdict: 'yes',
    verdictNote: {
      nl: 'Vergeten systemen en testomgevingen met echte klantdata.',
      en: 'Forgotten systems and test environments holding real customer data.',
    },
    source: {
      label: 'DutchNews',
      href: 'https://www.dutchnews.nl/2026/12/hackers-breach-reservations-system-used-by-top-dutch-restaurants/',
    },
  },
  {
    company: 'Odido',
    monogram: 'O',
    logo: '/img/incidents/odido.svg',
    date: { nl: 'feb 2026', en: 'Feb 2026' },
    what: {
      nl: 'Hackers haalden gegevens van zo’n 6,2 miljoen klantaccounts uit een klantcontactsysteem. Odido betaalde het geëiste losgeld niet; daarna werd de data online gezet.',
      en: 'Hackers took data on some 6.2 million customer accounts from a customer contact system. Odido refused to pay the ransom; the data was then published.',
    },
    impact: {
      nl: '±6,2 mln klantaccounts · een van de grootste datalekken in Nederland',
      en: '±6.2M customer accounts · one of the largest breaches in the Netherlands',
    },
    causes: [
      { nl: 'Mensen', en: 'People' },
      { nl: 'Te lang bewaard', en: 'Kept too long' },
    ],
    verdict: 'partly',
    verdictNote: {
      nl: 'Wie bij welke data kan en hoe lang je die bewaart: ja. Een aanvaller die zich voordoet als collega: nee.',
      en: 'Who can reach which data and how long you keep it: yes. An attacker posing as a colleague: no.',
    },
    source: {
      label: 'Computable',
      href: 'https://www.computable.nl/2026/02/12/datalek-treft-62-miljoen-odido-klantenaccounts/',
    },
  },
  {
    company: 'PHP',
    monogram: 'php',
    logo: '/img/incidents/php.svg',
    date: { nl: 'okt 2026', en: 'Oct 2026' },
    what: {
      nl: 'Kritieke lekken in PHP, de programmeertaal onder miljoenen websites. DigiD, MijnOverheid en de site van de Tweede Kamer gingen uit voorzorg offline tot er updates waren.',
      en: 'Critical flaws in PHP, the language behind millions of websites. DigiD, MijnOverheid and the Dutch parliament’s site went offline as a precaution until patches landed.',
    },
    impact: {
      nl: 'Landelijke diensten tijdelijk offline · geen misbruik bevestigd in NL',
      en: 'National services briefly offline · no confirmed abuse in NL',
    },
    causes: [{ nl: 'Verouderde software', en: 'Outdated software' }],
    verdict: 'yes',
    verdictNote: {
      nl: 'Welke softwareversies je app of website gebruikt en of daar bekende lekken in zitten.',
      en: 'Which software versions your app or website runs and whether they have known flaws.',
    },
    source: {
      label: 'NOS',
      href: 'https://nos.nl/artikel/2636055-veel-websites-kwetsbaar-voor-lekken-in-populaire-programmeertaal',
    },
  },
  {
    company: 'Albert Heijn',
    monogram: 'AH',
    logo: '/img/incidents/albert-heijn.svg',
    date: { nl: 'okt 2026', en: 'Oct 2026' },
    what: {
      nl: 'Moederbedrijf Ahold Delhaize zette na verdachte activiteit een groot deel van de systemen uit. Webshop en bezorging van Albert Heijn lagen ruim een week stil; ook Etos en Gall & Gall werden geraakt.',
      en: 'Parent company Ahold Delhaize shut down much of its systems after suspicious activity. Albert Heijn’s web shop and deliveries were down for over a week; Etos and Gall & Gall were hit too.',
    },
    impact: {
      nl: 'Ruim een week geen online bestellingen · geen bewijs van datadiefstal',
      en: 'Over a week without online orders · no evidence of data theft',
    },
    causes: [{ nl: 'Oorzaak niet openbaar', en: 'Cause not disclosed' }],
    verdict: 'no',
    verdictNote: {
      nl: 'Een aanval op de interne IT van een concern valt buiten een check van je app of website.',
      en: 'An attack on a group’s internal IT is outside a check of your app or website.',
    },
    source: { label: 'Cybernews', href: 'https://cybernews.com/news/ahold-delhaize-cyberattack/' },
  },
];

type Severity = 'critical' | 'high' | 'medium';

const SEVERITY: Record<Severity, { label: L; cls: string }> = {
  critical: { label: { nl: 'Kritiek', en: 'Critical' }, cls: 'bg-[#ff4d3d] text-white' },
  high: { label: { nl: 'Hoog', en: 'High' }, cls: 'bg-[#ff9a3d] text-[#14181d]' },
  medium: { label: { nl: 'Middel', en: 'Medium' }, cls: 'bg-[#f5d94a] text-[#14181d]' },
};

const IMPACT_ROWS: { sev: Severity; impact: L; cost: L; cause: L }[] = [
  {
    sev: 'critical',
    impact: { nl: 'Klantdata ligt op straat', en: 'Customer data is exposed' },
    cost: {
      nl: 'AVG-boete tot 4% van je jaaromzet · meldplicht binnen 72 uur',
      en: 'GDPR fine up to 4% of annual turnover · 72-hour notification duty',
    },
    cause: { nl: 'klantentabel leesbaar zonder login', en: 'customer table readable without login' },
  },
  {
    sev: 'critical',
    impact: { nl: 'Iedereen kan zichzelf admin maken', en: 'Anyone can make themselves admin' },
    cost: { nl: 'Fraude, gemanipuleerde orders en prijzen', en: 'Fraud, tampered orders and prices' },
    cause: { nl: 'admin-route zonder authenticatie', en: 'admin route without authentication' },
  },
  {
    sev: 'high',
    impact: { nl: 'Jij betaalt de AI-rekening van een ander', en: 'You pay someone else’s AI bill' },
    cost: { nl: 'Onverwachte kosten, geblokkeerde accounts', en: 'Surprise costs, blocked accounts' },
    cause: { nl: 'API-sleutel zichtbaar in de browser', en: 'API key visible in the browser' },
  },
  {
    sev: 'medium',
    impact: { nl: 'Eén foute actie wist productie', en: 'One wrong action wipes production' },
    cost: { nl: 'Omzet ligt stil tijdens herstel', en: 'Revenue stops during recovery' },
    cause: { nl: 'test en productie delen één database', en: 'test and production share one database' },
  },
];

const AI_KNOWS: L[] = [
  { nl: 'Code schrijven die draait', en: 'Writing code that runs' },
  { nl: 'Patronen die vaak op internet staan', en: 'Patterns that are common online' },
  { nl: 'Wat jij in je prompt zet', en: 'Whatever you put in your prompt' },
];

const AI_DOESNT_KNOW: L[] = [
  { nl: 'Jullie securitybeleid en protocollen', en: 'Your security policy and protocols' },
  { nl: 'Welke data gevoelig is', en: 'Which data is sensitive' },
  { nl: 'Wie waarbij mag: rollen en rechten', en: 'Who may access what: roles and rights' },
  { nl: 'Jullie AVG- en klantafspraken', en: 'Your GDPR and customer agreements' },
  { nl: 'Hoe jullie infrastructuur in elkaar zit', en: 'How your infrastructure fits together' },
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
      nl: 'Een login-scherm voorin zegt niets over de routes erachter. We testen wat je kunt zonder account, en wat je met een gewoon account van een ander kunt zien of wijzigen.',
      en: 'A login screen up front says nothing about the routes behind it. We test what you can do without an account, and what a regular account can see or change of someone else’s.',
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

const PRESS: {
  outlet: string;
  logo: string;
  date: L;
  headline: string;
  summary: L;
  cause: L;
  href: string;
}[] = [
  {
    outlet: 'WIRED',
    logo: '/img/press/wired.png',
    date: { nl: '7 mei 2026', en: '7 May 2026' },
    headline: 'Thousands of Vibe-Coded Apps Expose Corporate and Personal Data on the Open Web',
    summary: {
      nl: 'Onderzoekers vonden meer dan 5.000 apps uit Lovable, Replit, Base44 en Netlify vrijwel zonder beveiliging. Zo’n 40% toonde gevoelige bedrijfs- of persoonsgegevens.',
      en: 'Researchers found more than 5,000 apps from Lovable, Replit, Base44 and Netlify with virtually no security. Around 40% exposed sensitive corporate or personal data.',
    },
    cause: { nl: 'Geen authenticatie / open URL', en: 'No authentication / open URL' },
    href: SOURCES.wired,
  },
  {
    outlet: 'CSO Online',
    logo: '/img/press/cso.png',
    date: { nl: '14 jan 2026', en: '14 Jan 2026' },
    headline: 'Output from vibe coding tools prone to critical security flaws, study finds',
    summary: {
      nl: 'Cursor, Claude Code, Codex, Replit en Devin bouwden dezelfde apps: 69 lekken in 15 applicaties, waaronder kritieke fouten in autorisatie en business logic.',
      en: 'Cursor, Claude Code, Codex, Replit and Devin built the same apps: 69 flaws across 15 applications, including critical authorization and business-logic failures.',
    },
    cause: { nl: 'Autorisatie & business logic', en: 'Authorization & business logic' },
    href: 'https://www.csoonline.com/article/4116923/output-from-vibe-coding-tools-prone-to-critical-security-flaws-study-finds.html',
  },
  {
    outlet: 'The Register',
    logo: '/img/press/theregister.png',
    date: { nl: '8 juli 2026', en: '8 July 2026' },
    headline: 'Bug in top AI coding agents shows that Unix-era security headaches never really die',
    summary: {
      nl: 'Wiz vond in minstens zes AI-codeerassistenten, waaronder Cursor en Claude Code, een patroon waarmee agents buiten hun sandbox bestanden konden schrijven.',
      en: 'Wiz found a pattern in at least six AI coding assistants, including Cursor and Claude Code, that let agents write files outside their sandbox.',
    },
    cause: { nl: 'Sandbox / agent-rechten', en: 'Sandbox / agent permissions' },
    href: 'https://www.theregister.com/security/2026/07/08/bug-in-top-ai-coding-agents-shows-that-unix-era-security-headaches-never-really-die/5268025',
  },
  {
    outlet: 'SecurityWeek',
    logo: '/img/press/securityweek.png',
    date: { nl: '15 jan 2026', en: '15 Jan 2026' },
    headline: 'Vibe Coding Tested: AI Agents Nail SQLi but Fail Miserably on Security Controls',
    summary: {
      nl: 'Alle vijf geteste agents introduceerden SSRF. CSRF, security headers en login rate limiting ontbraken vrijwel overal — ze probeerden het vaak niet eens.',
      en: 'All five tested agents introduced SSRF. CSRF, security headers and login rate limiting were almost always missing — often they did not even try.',
    },
    cause: { nl: 'Ontbrekende security controls', en: 'Missing security controls' },
    href: 'https://www.securityweek.com/vibe-coding-tested-ai-agents-nail-sqli-but-fail-miserably-on-security-controls/',
  },
];

const PHASES: {
  index: string;
  when: L;
  title: L;
  price: L;
  body: L;
  items: L[];
}[] = [
  {
    index: '01',
    when: { nl: 'Week 1', en: 'Week 1' },
    title: { nl: 'Vibe Check', en: 'Vibe Check' },
    price: VIBE_CHECK_PRICE,
    body: {
      nl: 'Een ervaren security lead leest je code en test je app of website. Gevonden lekken proberen we ook echt te misbruiken, binnen afspraken die je vooraf tekent. Scans gebruiken we als hulpmiddel.',
      en: 'An experienced security lead reads your code and tests your app or website. We also try to actually exploit what we find, within limits you sign off up front. Scans are just a tool.',
    },
    items: [
      { nl: 'Rapport per risico, in gewone taal', en: 'Report per risk, in plain language' },
      { nl: 'Elk risico vertaald naar zakelijke impact', en: 'Each risk translated to business impact' },
      { nl: 'Herstelplan met prioriteit', en: 'Prioritised fix plan' },
      { nl: 'Bespreking met directie en IT', en: 'Walkthrough with leadership and IT' },
      { nl: 'Eén hertest van de bevindingen, binnen 3 maanden', en: 'One retest of the findings, within 3 months' },
    ],
  },
  {
    index: '02',
    when: { nl: 'Week 2+', en: 'Week 2+' },
    title: { nl: 'Repareren of herbouwen', en: 'Fix or rebuild' },
    price: { nl: 'Prijs volgt uit de check', en: 'Priced after the check' },
    body: {
      nl: 'Soms is dichten genoeg, soms is herbouwen goedkoper. Dat zeggen we eerlijk.',
      en: 'Sometimes patching is enough, sometimes rebuilding is cheaper. We say so honestly.',
    },
    items: [
      { nl: 'Lekken dichten in je bestaande app of website', en: 'Close the holes in your current app or website' },
      { nl: 'Of productieklaar herbouwen', en: 'Or rebuild production-ready' },
      { nl: 'Jij blijft eigenaar van code en data', en: 'You keep ownership of code and data' },
    ],
  },
  {
    index: '03',
    when: { nl: 'Daarna', en: 'Then' },
    title: { nl: 'Beschermlaag', en: 'Protection layer' },
    price: { nl: 'Op maat', en: 'Tailored' },
    body: {
      nl: 'Er worden elke dag nieuwe lekken ontdekt, door AI nog sneller. Daarom houden we je app of website daarna in de gaten.',
      en: 'New vulnerabilities are found every day, and AI makes that even faster. So we keep watching your app or website afterwards.',
    },
    items: [
      { nl: 'Application firewall, waar je hosting dat toelaat', en: 'Application firewall, where your hosting allows it' },
      { nl: 'Meldingen ingericht, naar jullie IT', en: 'Alerts set up, routed to your IT' },
      { nl: 'Periodieke herscan, pentest op afspraak', en: 'Periodic rescan, pentest by arrangement' },
    ],
  },
  {
    index: '04',
    when: { nl: 'Blijvend', en: 'Ongoing' },
    title: { nl: 'Veilig doorbouwen', en: 'Keep building safely' },
    price: { nl: 'Onderdeel van de beschermlaag', en: 'Part of the protection layer' },
    body: {
      nl: 'Zit alles dicht en staat de beschermlaag? Dan bouwen je teams gewoon verder, binnen jullie regels en op een veilige basis.',
      en: 'Holes closed and the layer in place? Then your teams keep building, within your rules and on a safe foundation.',
    },
    items: [
      { nl: 'Spelregels die passen bij jullie beleid', en: 'Ground rules that fit your policy' },
      { nl: 'Een veilige standaard-stack', en: 'A safe default stack' },
      { nl: 'Korte check voordat iets live gaat', en: 'Quick check before anything goes live' },
    ],
  },
];

const NEEDS: L[] = [
  { nl: 'Een link naar de app of website', en: 'A link to the app or website' },
  { nl: 'Een testaccount, liefst twee', en: 'A test account, ideally two' },
  { nl: 'Getekende toestemming om te testen', en: 'Signed permission to test' },
  { nl: 'Liefst ook toegang tot de code', en: 'Ideally, access to the code too' },
];

const FAQ: { q: L; a: L }[] = [
  {
    q: { nl: 'Wat doet de gratis pre-scan precies?', en: 'What exactly does the free pre-scan do?' },
    a: {
      nl: 'We kijken van buitenaf naar je app of website, zoals iedere bezoeker dat kan: open databases, sleutels in de browsercode, verouderde software en beveiligingsinstellingen. We loggen niet in, wijzigen niets en belasten hem niet. We scannen alleen met jouw toestemming en nadat we hebben gecheckt dat het domein bij jullie hoort. De resultaten bespreken we samen in een gesprek van 30 minuten. Een pre-scan vervangt geen volledige Vibe Check: die kijkt ook achter de inlog en in de code.',
      en: 'We look at your app or website from the outside, the way any visitor could: open databases, keys in the browser code, outdated software and security settings. We don’t log in, change anything or put load on it. We only scan with your permission and after checking the domain is yours. We go through the results together in a 30-minute call. A pre-scan doesn’t replace a full Vibe Check, which also looks behind the login and into the code.',
    },
  },
  {
    q: { nl: 'Zijn jullie tegen vibe coding?', en: 'Are you against vibe coding?' },
    a: {
      nl: 'Nee. We bouwen zelf dagelijks met AI. Juist daarom weten we waar het risico zit. Experimenteren is goed; ongecontroleerd live zetten met klantdata niet.',
      en: 'No. We build with AI every day, which is exactly why we know where the risk is. Experimenting is good; shipping customer data unchecked is not.',
    },
  },
  {
    q: { nl: 'Zetten jullie ons IT-team niet voor schut?', en: 'Won’t this make our IT team look bad?' },
    a: {
      nl: 'Nee. Bevindingen delen we alleen met wie jij aanwijst, en we werken samen met je IT-team. Het gaat om een oplossing, niet om een schuldvraag.',
      en: 'No. We share findings only with the people you choose, and we work alongside your IT team. It’s about a fix, not about blame.',
    },
  },
  {
    q: { nl: 'Wat kost een Vibe Check?', en: 'What does a Vibe Check cost?' },
    a: {
      nl: 'Vanaf €4.000 excl. btw, inclusief één hertest binnen 3 maanden. Na een korte intake weet je de vaste prijs; die hangt af van de omvang van je app of website. Repareren of herbouwen is een aparte opdracht, met een eigen vaste prijs op basis van de bevindingen.',
      en: 'From €4,000 excl. VAT, including one retest within 3 months. After a short intake you get a fixed price, depending on the size of your app or website. Fixing or rebuilding is a separate job, with its own fixed price based on the findings.',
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
    q: { nl: 'Welke apps en websites checken jullie?', en: 'Which apps and websites do you check?' },
    a: {
      nl: 'Lovable, Bolt, Replit, v0, Base44, Cursor, Claude Code, Codex, Copilot of zelf geschreven. Het gaat om wat er live staat, niet om de tool.',
      en: 'Lovable, Bolt, Replit, v0, Base44, Cursor, Claude Code, Codex, Copilot or hand-written. What matters is what is live, not the tool.',
    },
  },
  {
    q: { nl: 'En als jullie niks vinden?', en: 'And if you find nothing?' },
    a: {
      nl: 'Dan krijg je een rapport met wat we hebben getest, wanneer en wat buiten de check viel. Een garantie dat er niets in zit kan niemand geven.',
      en: 'Then you get a report of what we tested, when, and what was out of scope. Nobody can guarantee there is nothing there.',
    },
  },
];

/* ── Small pieces ──────────────────────────────────────────────────────── */

function SourceLink({ href, label, tone = 'dark' }: { href: string; label: string; tone?: 'dark' | 'light' }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`font-mono text-[11px] underline underline-offset-2 transition-colors ${
        tone === 'dark'
          ? 'text-white/35 decoration-white/20 hover:text-white/70'
          : 'text-[#14181d]/45 decoration-[#14181d]/20 hover:text-[#14181d]'
      }`}
    >
      {label}
    </a>
  );
}

/* ── Hero impact readout ───────────────────────────────────────────────── */

function ImpactReadout({ lang }: { lang: Lang }) {
  const reduce = useReducedMotion();

  return (
    <div className="relative overflow-hidden rounded-[4px] border border-white/12 bg-[#0d1015]/90 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8)]">
      <CornerMarks size={9} />
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
        <span className="flex items-center gap-2.5">
          <VoltDot />
          <Mono className="text-white/60">Vibe Check · {lang === 'en' ? 'sample' : 'voorbeeld'}</Mono>
        </span>
        <Mono className="text-white/30">{lang === 'en' ? 'in business terms' : 'vertaald naar impact'}</Mono>
      </div>

      <div className="border-b border-white/10 px-4 py-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <Mono className="text-white/40">{lang === 'en' ? 'Risk profile' : 'Risicoprofiel'}</Mono>
            <p className="mt-2 font-host text-2xl font-medium text-[#ff6a5a]">{lang === 'en' ? 'High' : 'Hoog'}</p>
          </div>
          <div className="flex items-end gap-1" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.4, delay: 0.4 + i * 0.12, ease }}
                className={`block w-5 origin-bottom ${i < 4 ? 'bg-[#ff4d3d]' : 'bg-white/10'}`}
                style={{ height: 10 + i * 6 }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="relative">
        {!reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 z-10 h-16 bg-gradient-to-b from-transparent via-bla-lime/[0.07] to-transparent"
            initial={{ top: '-20%' }}
            animate={{ top: ['-20%', '110%'] }}
            transition={{ duration: 2.4, ease: 'linear', repeat: Infinity, repeatDelay: 1.6 }}
          />
        )}
        <ul className="divide-y divide-white/[0.07]">
          {IMPACT_ROWS.map((r, i) => (
            <motion.li
              key={r.impact.nl}
              initial={reduce ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.8 + i * 0.2, ease }}
              className="flex items-start gap-3 px-4 py-3.5"
            >
              <span
                className={`mt-[2px] w-[60px] shrink-0 rounded-[2px] py-[3px] text-center font-mono text-[9.5px] uppercase tracking-[0.1em] ${SEVERITY[r.sev].cls}`}
              >
                {SEVERITY[r.sev].label[lang]}
              </span>
              <span className="min-w-0">
                <span className="block font-host text-[15px] font-medium leading-snug text-white">{r.impact[lang]}</span>
                <span className="mt-1 block font-host text-[13px] leading-snug text-white/60">{r.cost[lang]}</span>
                <span className="mt-1.5 block font-mono text-[10.5px] text-white/30">
                  {lang === 'en' ? 'cause' : 'oorzaak'}: {r.cause[lang]}
                </span>
              </span>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
        <Mono className="text-white/45">
          {lang === 'en' ? 'Avg. cost of a data breach' : 'Gem. schade per datalek'}:{' '}
          <span className="text-white">{lang === 'en' ? '≈ €4.3M' : '≈ €4,3 mln'}</span>
        </Mono>
        <SourceLink href={SOURCES.ibm} label="IBM, 2026" />
      </div>
    </div>
  );
}

/* ── Sections ──────────────────────────────────────────────────────────── */

function Hero({ lang }: { lang: Lang }) {
  const stats: { k: string; v: L; src?: { label: string; href: string } }[] = [
    {
      k: lang === 'en' ? '≈ €4.3M' : '≈ €4,3 mln',
      v: { nl: 'gemiddelde schade per datalek', en: 'average cost of a data breach' },
      src: { label: 'IBM, 2026', href: SOURCES.ibm },
    },
    {
      k: '4%',
      v: { nl: 'van je jaaromzet: maximale AVG-boete', en: 'of annual turnover: maximum GDPR fine' },
      src: { label: lang === 'en' ? 'GDPR art. 83' : 'AVG art. 83', href: SOURCES.gdpr },
    },
    {
      k: '±1 ' + (lang === 'en' ? 'week' : 'week'),
      v: { nl: 'van scan tot herstelplan', en: 'from scan to fix plan' },
    },
  ];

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
                {lang === 'en' ? 'Security for apps and websites' : 'Security voor apps en websites'}
              </Mono>
            </span>
            <h1 className="mt-6 font-host text-[2.6rem] font-light leading-[0.98] tracking-[-0.035em] md:text-[4.5rem]">
              {lang === 'en' ? 'Built with AI?' : 'Gebouwd met AI?'}
              <br />
              <span className="font-medium text-bla-lime">
                {lang === 'en' ? 'But is it safe?' : 'Maar is het ook veilig?'}
              </span>
            </h1>
            <p className="mt-6 font-host text-xl font-light leading-snug text-white md:text-2xl">
              {lang === 'en' ? 'Get it checked before someone else does.' : 'Laat het checken voordat een ander dat doet.'}
            </p>
            <p className="mt-4 max-w-xl font-host text-base leading-relaxed text-white/60 md:text-lg">
              {lang === 'en'
                ? 'With Lovable, Cursor, Claude Code or Codex your team has a working app in an afternoon. What you don’t see: open databases, keys in the browser and doors without locks. An experienced security lead goes looking for them and explains what each one means for your business.'
                : 'Met Lovable, Cursor, Claude Code of Codex heeft je team in een middag een werkende app. Wat je niet ziet: open databases, sleutels in de browser en deuren zonder slot. Een ervaren security lead gaat ernaar op zoek en legt uit wat het voor je bedrijf betekent.'}
            </p>
            <div className="mt-8 max-w-xl">
              <p className="mb-4 font-host text-[17px] font-medium text-white">
                {lang === 'en' ? 'Start with a free pre-scan of your app or website.' : 'Begin met een gratis pre-scan van je app of website.'}
              </p>
              <VibeCheckRequest lang={lang} source="vibe-check-hero" path="prescan" trigger="domain" />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-3 font-host text-[15px] text-white/70">
              {lang === 'en' ? 'Rather talk first?' : 'Liever eerst overleggen?'}
              <VibeCheckRequest
                lang={lang}
                source="vibe-check-hero"
                path="call"
                variant="secondary"
                size="sm"
                label={lang === 'en' ? 'Exploratory call' : 'Verkenningsgesprek'}
              />
            </div>
            <p className="mt-4 font-host text-[14px] text-white/60">
              {lang === 'en'
                ? 'Free and without obligation. We scan from the outside only, with your permission, and go through the results together.'
                : 'Gratis en vrijblijvend. We scannen alleen van buitenaf, met jouw toestemming, en bespreken de resultaten samen.'}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
            className="lg:col-span-5"
          >
            <ImpactReadout lang={lang} />
          </motion.div>
        </div>

        <dl className="mt-16 grid grid-cols-1 border-t border-white/10 sm:grid-cols-3 md:mt-20">
          {stats.map((s) => (
            <div key={s.k} className="border-b border-white/10 py-6 sm:border-b-0 sm:border-r sm:pr-6 sm:last:border-r-0 md:py-8 sm:[&:not(:first-child)]:pl-6">
              <dt className="font-host text-4xl font-light tracking-[-0.03em] text-white md:text-5xl">{s.k}</dt>
              <dd className="mt-2 max-w-[30ch] font-host text-sm leading-relaxed text-white/55">
                {s.v[lang]}
                {s.src && (
                  <span className="ml-1.5">
                    <SourceLink href={s.src.href} label={s.src.label} />
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function WhyNow({ lang }: { lang: Lang }) {
  return (
    <section id="waarom-nu" className="relative w-full scroll-mt-20 bg-[#f1ede4] text-[#14181d]">
      <ColumnGuides tone="light" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="01"
          label={lang === 'en' ? 'Why now' : 'Waarom nu'}
          meta={lang === 'en' ? 'everyone is building' : 'iedereen bouwt'}
          tone="light"
        />

        <div className="grid grid-cols-12 gap-x-6 gap-y-10 md:gap-x-10">
          <div className="col-span-12 lg:col-span-7">
            <h2 className="font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:text-[4.25rem]">
              {lang === 'en' ? 'Everyone builds. ' : 'Iedereen bouwt. '}
              <span className="font-medium">{lang === 'en' ? 'Hardly anyone checks.' : 'Bijna niemand checkt.'}</span>
            </h2>
            <div className="mt-8 max-w-xl space-y-5 font-host text-base leading-relaxed text-[#14181d]/75 md:text-lg">
              <p>
                {lang === 'en'
                  ? 'In the past year, building software stopped being the IT department’s job. Marketers, operations managers and founders now ship their own tools with AI. That’s great — until customer data goes in.'
                  : 'In het afgelopen jaar is software bouwen geen werk meer van alleen de IT-afdeling. Marketeers, operations-managers en founders zetten nu zelf tools live met AI. Prachtig — tot er klantdata in gaat.'}
              </p>
              <p>
                {lang === 'en'
                  ? 'Most of these builders have no background in data infrastructure or security. They follow what the AI tells them. And the AI mainly tells them one thing: it works.'
                  : 'De meeste van die bouwers hebben geen achtergrond in data-infrastructuur of security. Ze volgen wat de AI zegt. En de AI zegt vooral één ding: het werkt.'}
              </p>
              <p className="font-medium text-[#14181d]">
                {lang === 'en'
                  ? 'But an AI doesn’t know your company. It builds what you ask for — not what your organisation requires.'
                  : 'Maar een AI kent jouw bedrijf niet. Hij bouwt wat je vraagt — niet wat je organisatie vereist.'}
              </p>
            </div>
          </div>

          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, ease }}
            className="relative col-span-12 self-start rounded-[4px] bg-[#14181d] p-6 text-white md:p-8 lg:col-span-5"
          >
            <CornerMarks size={10} />
            <Mono className="text-white/45">{lang === 'en' ? 'AI-generated code' : 'Code geschreven door AI'}</Mono>
            <p className="mt-4 font-host text-[5.5rem] font-light leading-none tracking-[-0.05em] text-bla-lime md:text-[7.5rem]">
              44%
            </p>
            <p className="mt-4 font-host text-lg leading-snug text-white/85">
              {lang === 'en'
                ? 'of AI code tasks still introduced a known security vulnerability.'
                : 'van de AI-codetaken bevatte nog steeds een bekend beveiligingslek.'}
            </p>
            <p className="mt-3 font-host text-[15px] leading-relaxed text-white/55">
              {lang === 'en'
                ? 'Security pass rates stayed flat at 56% — while AI now writes about half of committed code in adopting organisations.'
                : 'De security-score bleef steken op 56% — terwijl AI in adopterende organisaties inmiddels zo’n helft van de commits schrijft.'}{' '}
              <SourceLink href={SOURCES.veracode} label="Veracode, 2026" />
            </p>
            <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden border border-white/10 bg-white/10">
              <div className="bg-[#14181d] p-4">
                <p className="font-host text-3xl font-light tracking-[-0.03em]">43%</p>
                <p className="mt-1.5 font-host text-[13px] leading-snug text-white/55">
                  {lang === 'en'
                    ? 'of security incidents involved AI tools used outside IT'
                    : 'van de security-incidenten ging via AI-tools buiten IT om'}
                </p>
              </div>
              <div className="bg-[#14181d] p-4">
                <p className="font-host text-3xl font-light tracking-[-0.03em]">{lang === 'en' ? '≈ €4.6M' : '≈ €4,6 mln'}</p>
                <p className="mt-1.5 font-host text-[13px] leading-snug text-white/55">
                  {lang === 'en'
                    ? 'average breach cost when that AI use had no oversight'
                    : 'gemiddelde schade als dat AI-gebruik niet werd gecontroleerd'}
                </p>
              </div>
            </div>
            <p className="mt-3 text-right">
              <SourceLink href={SOURCES.ibm} label="IBM, 2026" />
            </p>
          </motion.aside>
        </div>

        <figure className="mt-16 border-y border-[#14181d]/12 py-10 md:mt-24 md:py-14">
          <blockquote className="max-w-4xl font-serif text-[1.9rem] italic leading-[1.15] tracking-[-0.01em] text-[#14181d] md:text-[3rem]">
            {lang === 'en'
              ? '“Anyone from your company at any moment can generate an app… without any security check. And they do.”'
              : '“Iedereen in je bedrijf kan op elk moment een app genereren… zonder securitycheck. En dat gebeurt.”'}
          </blockquote>
          <figcaption className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-host text-sm text-[#14181d]/60">
            <span>
              Dor Zvi,{' '}
              {lang === 'en' ? 'CEO RedAccess, in' : 'CEO RedAccess, in'}
            </span>
            <a
              href={SOURCES.wired}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#14181d] underline decoration-[#14181d]/25 underline-offset-2 hover:decoration-[#14181d]"
            >
              <Image src="/img/press/wired.png" alt="" width={16} height={16} className="rounded-[2px]" />
              WIRED
            </a>
          </figcaption>
        </figure>

        <div className="mt-16 md:mt-24">
          <h3 className="max-w-3xl font-host text-2xl font-light leading-tight tracking-[-0.02em] md:text-[2.25rem]">
            {lang === 'en' ? 'What the AI knows, ' : 'Wat de AI weet, '}
            <span className="font-medium">{lang === 'en' ? 'and what it can’t.' : 'en wat hij niet kan weten.'}</span>
          </h3>
          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden border border-[#14181d]/12 bg-[#14181d]/12 md:grid-cols-2">
            <div className="bg-white p-6 md:p-8">
              <Mono className="text-[#14181d]/45">{lang === 'en' ? 'The AI knows' : 'De AI weet'}</Mono>
              <ul className="mt-5 space-y-3">
                {AI_KNOWS.map((it) => (
                  <li key={it.nl} className="flex items-start gap-3 font-host text-[15px] text-[#14181d]/80 md:text-base">
                    <span aria-hidden className="mt-[1px] font-mono text-sm text-[#14181d]/45">✓</span>
                    {it[lang]}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#14181d] p-6 text-white md:p-8">
              <Mono className="text-[#ff8a7d]">{lang === 'en' ? 'The AI doesn’t know' : 'De AI weet niet'}</Mono>
              <ul className="mt-5 space-y-3">
                {AI_DOESNT_KNOW.map((it) => (
                  <li key={it.nl} className="flex items-start gap-3 font-host text-[15px] text-white/85 md:text-base">
                    <span aria-hidden className="mt-[1px] font-mono text-sm text-[#ff6a5a]">✕</span>
                    {it[lang]}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 md:mt-24">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <h3 className="font-host text-2xl font-light leading-tight tracking-[-0.02em] md:text-[2.25rem]">
              {lang === 'en' ? 'Where it goes wrong ' : 'Waar het misgaat, '}
              <span className="font-medium">{lang === 'en' ? 'and what we check.' : 'en wat we checken.'}</span>
            </h3>
            <Mono className="text-[#14181d]/45">
              {String(CHECKS.length).padStart(2, '0')} {lang === 'en' ? 'risk areas' : 'risicogebieden'}
            </Mono>
          </div>
          <ol className="mt-8 grid grid-cols-1 gap-px overflow-hidden border border-[#14181d]/10 bg-[#14181d]/10 md:grid-cols-2 lg:grid-cols-3">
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
                <h4 className="mt-5 font-host text-[1.35rem] font-medium leading-tight tracking-[-0.01em]">
                  {c.title[lang]}
                </h4>
                <p className="mt-3 flex-1 font-host text-[15px] leading-relaxed text-[#14181d]/65">{c.body[lang]}</p>
                <div className="mt-6 flex items-center gap-2 border-t border-[#14181d]/10 pt-4">
                  <span aria-hidden className="h-[6px] w-[6px] bg-[#ff4d3d]" />
                  <Mono className="text-[#14181d]/55">{c.risk[lang]}</Mono>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Press({ lang }: { lang: Lang }) {
  return (
    <section className="relative w-full overflow-hidden bg-[#0a0b0e] text-white">
      <ColumnGuides />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="02"
          label={lang === 'en' ? 'In the news' : 'In het nieuws'}
          meta={lang === 'en' ? 'external publications · 2026' : 'externe publicaties · 2026'}
        />
        <div className="grid grid-cols-12 gap-x-6 gap-y-6 md:gap-x-10">
          <h2 className="col-span-12 font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:col-span-8 md:text-[4.25rem]">
            {lang === 'en' ? 'Not theory. ' : 'Geen theorie. '}
            <span className="font-medium text-bla-lime">{lang === 'en' ? 'It made the news.' : 'Het staat in de krant.'}</span>
          </h2>
          <p className="col-span-12 max-w-md font-host text-base leading-relaxed text-white/60 md:col-span-4 md:pt-10 md:text-lg">
            {lang === 'en'
              ? 'What journalists and security researchers reported in 2026. Every case came down to something a check would have caught.'
              : 'Wat journalisten en securityonderzoekers in 2026 publiceerden. Elk geval kwam neer op iets wat een check had gevonden.'}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:mt-16 md:grid-cols-2 md:gap-6">
          {PRESS.map((p, i) => (
            <motion.a
              key={p.outlet}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: (i % 2) * 0.08, ease }}
              className="group relative flex flex-col bg-[#fbfaf6] p-6 text-[#14181d] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:-translate-y-1 md:p-8"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#14181d]/15 pb-4">
                <span className="flex items-center gap-2.5">
                  <Image src={p.logo} alt="" width={22} height={22} className="rounded-[3px]" />
                  <span className="font-host text-[15px] font-semibold tracking-[-0.01em]">{p.outlet}</span>
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#14181d]/45">{p.date[lang]}</span>
              </div>
              <h3 lang="en" className="mt-5 font-serif text-[1.45rem] leading-[1.2] tracking-[-0.005em] md:text-[1.7rem]">
                {p.headline}
              </h3>
              <p className="mt-4 flex-1 font-host text-[15px] leading-relaxed text-[#14181d]/65">{p.summary[lang]}</p>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#14181d]/10 pt-4">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="h-[6px] w-[6px] bg-[#ff4d3d]" />
                  <Mono className="text-[#14181d]/55">{p.cause[lang]}</Mono>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.12em] text-[#14181d]/45 transition-colors group-hover:text-[#14181d]">
                  {lang === 'en' ? 'Read article' : 'Lees artikel'}
                  <ArrowUpRight aria-hidden className="h-3 w-3" />
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Incidents({ lang }: { lang: Lang }) {
  const reduce = useReducedMotion();
  return (
    <section className="relative w-full bg-[#f1ede4] text-[#14181d]">
      <ColumnGuides tone="light" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="03"
          label={lang === 'en' ? 'Recent in the Netherlands' : 'Recent in Nederland'}
          meta={lang === 'en' ? 'publicly reported · 2026' : 'openbaar gemeld · 2026'}
          tone="light"
        />
        <div className="grid grid-cols-12 gap-x-6 gap-y-6 md:gap-x-10">
          <h2 className="col-span-12 font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:col-span-8 md:text-[4.25rem]">
            {lang === 'en' ? 'Every leak ' : 'Elk lek '}
            <span className="font-medium">{lang === 'en' ? 'turns into fraud.' : 'wordt fraude.'}</span>
          </h2>
          <p className="col-span-12 max-w-md font-host text-base leading-relaxed text-[#14181d]/65 md:col-span-4 md:pt-10 md:text-lg">
            {lang === 'en'
              ? 'Cybercrime is an economy with its own suppliers and ready-made kits. Stolen data is put to work within days. Four incidents from this year, each with a different cause. Not all of them a check would have caught, and we say so.'
              : 'Cybercrime is een economie met eigen leveranciers en kant-en-klare pakketten. Gestolen data wordt binnen dagen ingezet. Vier incidenten van dit jaar, elk met een andere oorzaak. Niet alles had een check gevonden, en dat zeggen we erbij.'}
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden border border-[#14181d]/12 bg-[#14181d]/12 md:mt-16 md:grid-cols-2">
          {INCIDENTS.map((it, i) => {
            const v = VERDICT[it.verdict];
            return (
              <motion.li
                key={it.company}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, delay: (i % 2) * 0.08, ease }}
                className="flex flex-col bg-[#fbfaf6] p-6 md:p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-3">
                    {it.logo ? (
                      <Image
                        src={it.logo}
                        alt=""
                        width={it.wordmark ? 96 : 32}
                        height={it.wordmark ? 28 : 32}
                        unoptimized
                        className={`${it.wordmark ? 'h-7 w-auto' : 'h-8 w-8'} object-contain opacity-80`}
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="flex h-9 w-9 items-center justify-center rounded-[3px] bg-[#14181d] font-host text-[13px] font-semibold tracking-[-0.02em] text-white"
                      >
                        {it.monogram}
                      </span>
                    )}
                    <span className={it.wordmark ? 'sr-only' : 'font-host text-[17px] font-semibold tracking-[-0.01em]'}>
                      {it.company}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#14181d]/45">{it.date[lang]}</span>
                </div>

                <p className="mt-5 flex-1 font-host text-[15px] leading-relaxed text-[#14181d]/75">{it.what[lang]}</p>

                <div className="mt-5 border-l-2 border-[#ff4d3d] pl-3">
                  <Mono className="text-[#14181d]/40">{lang === 'en' ? 'Impact' : 'Impact'}</Mono>
                  <p className="mt-1 font-host text-[14px] font-medium leading-snug">{it.impact[lang]}</p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {it.causes.map((c) => (
                    <span
                      key={c.nl}
                      className="rounded-[2px] border border-[#14181d]/15 px-2 py-[3px] font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#14181d]/60"
                    >
                      {c[lang]}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex flex-col gap-3 border-t border-[#14181d]/10 pt-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <span className={`inline-block rounded-[2px] px-2 py-[3px] font-mono text-[10.5px] uppercase tracking-[0.08em] ${v.cls}`}>
                      {v.label[lang]}
                    </span>
                    <p className="mt-2 font-host text-[13.5px] leading-snug text-[#14181d]/65">{it.verdictNote[lang]}</p>
                  </div>
                  <span className="shrink-0">
                    <SourceLink href={it.source.href} label={it.source.label} tone="light" />
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-col gap-4 border border-[#14181d]/12 bg-[#14181d] p-5 text-white md:mt-8 md:flex-row md:items-center md:justify-between md:p-6">
          <p className="font-host text-[15px] leading-snug">
            <span className="font-medium text-bla-lime">{lang === 'en' ? 'Heads-up: ' : 'Let op: '}</span>
            {lang === 'en'
              ? 'PHP 8.2 stops receiving security updates after 31 December 2026. Older versions already get none.'
              : 'PHP 8.2 krijgt na 31 december 2026 geen beveiligingsupdates meer. Oudere versies krijgen die al niet meer.'}
          </p>
          <SourceLink href="https://www.php.net/supported-versions.php" label="php.net" />
        </div>

        <p className="mt-4 font-host text-xs leading-relaxed text-[#14181d]/45">
          {lang === 'en'
            ? 'Based on public reporting at the time of writing. Some investigations are ongoing; see the sources for the latest status.'
            : 'Gebaseerd op openbare berichtgeving op het moment van schrijven. Sommige onderzoeken lopen nog; zie de bronnen voor de actuele stand.'}
        </p>
      </div>
    </section>
  );
}

const PRESCAN_STEPS: { t: L; d: L }[] = [
  {
    t: { nl: 'Jij geeft toestemming', en: 'You give permission' },
    d: {
      nl: 'Domein invullen, aanvinken wat we wel en niet mogen. Twee minuten.',
      en: 'Enter your domain, tick what we may and may not do. Two minutes.',
    },
  },
  {
    t: { nl: 'Wij scannen van buitenaf', en: 'We scan from the outside' },
    d: {
      nl: 'Open databases, sleutels in de browser, verouderde software. Zonder in te loggen of iets te veranderen.',
      en: 'Open databases, keys in the browser, outdated software. Without logging in or changing anything.',
    },
  },
  {
    t: { nl: 'We bespreken het samen', en: 'We go through it together' },
    d: {
      nl: '30 minuten: wat we zagen, wat het betekent en of een volledige Vibe Check nodig is.',
      en: '30 minutes: what we saw, what it means and whether a full Vibe Check is needed.',
    },
  },
];

function PrescanBand({ lang }: { lang: Lang }) {
  return (
    <div className="relative mt-14 overflow-hidden bg-[#14181d] text-white md:mt-20">
      <CornerMarks size={10} />
      <div className="grid grid-cols-1 gap-8 p-6 md:p-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="h-[6px] w-[6px] bg-bla-lime" />
            <Mono className="text-bla-lime">{lang === 'en' ? 'Step 00 · free' : 'Stap 00 · gratis'}</Mono>
          </span>
          <h3 className="mt-4 font-host text-[1.9rem] font-light leading-[1.05] tracking-[-0.02em] md:text-[2.25rem]">
            {lang === 'en' ? 'Not sure yet? ' : 'Nog niet zeker? '}
            <span className="font-medium text-bla-lime">{lang === 'en' ? 'Start with a free pre-scan.' : 'Begin met een gratis pre-scan.'}</span>
          </h3>
          <div className="mt-6">
            <VibeCheckRequest lang={lang} source="vibe-check-prescan-band" path="prescan" size="sm" />
          </div>
        </div>
        <ol className="grid grid-cols-1 gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-3 lg:col-span-8">
          {PRESCAN_STEPS.map((s, i) => (
            <li key={s.t.nl} className="bg-[#14181d] p-5">
              <Mono className="text-white/35">0{i + 1}</Mono>
              <p className="mt-3 font-host text-[16px] font-medium leading-snug">{s.t[lang]}</p>
              <p className="mt-2 font-host text-[14px] leading-relaxed text-white/60">{s.d[lang]}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Process({ lang }: { lang: Lang }) {
  return (
    <section className="relative w-full bg-[#f8f6f0] text-[#14181d]">
      <ColumnGuides tone="light" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 md:px-10 md:py-28">
        <SectionHead
          index="04"
          label={lang === 'en' ? 'How it works' : 'Zo werkt het'}
          meta={lang === 'en' ? 'check · fix · protect · build' : 'checken · fixen · beschermen · bouwen'}
          tone="light"
        />
        <div className="grid grid-cols-12 gap-x-6 gap-y-6 md:gap-x-10">
          <h2 className="col-span-12 font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:col-span-7 md:text-[4.25rem]">
            {lang === 'en' ? 'Start small. ' : 'Klein beginnen. '}
            <span className="font-medium">{lang === 'en' ? 'Decide with facts.' : 'Beslissen op feiten.'}</span>
          </h2>
          <p className="col-span-12 max-w-md font-host text-base leading-relaxed text-[#14181d]/70 md:col-span-5 md:pt-10 md:text-lg">
            {lang === 'en'
              ? 'Within a week you know where you stand, for a fixed price. Then you choose: fix it yourself, have us do it, or leave it.'
              : 'Binnen een week weet je waar je staat, voor een vaste prijs. Daarna kies je zelf: zelf repareren, door ons laten doen, of laten zo.'}
          </p>
        </div>

        <PrescanBand lang={lang} />

        <ol className="relative mt-14 grid grid-cols-1 gap-8 md:mt-16 lg:grid-cols-4 lg:gap-5">
          <span
            aria-hidden
            className="absolute bottom-0 left-[7px] top-2 w-px bg-[#14181d]/15 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[7px] lg:h-px lg:w-auto"
          />
          {PHASES.map((p, i) => {
            const first = i === 0;
            return (
              <motion.li
                key={p.index}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, delay: i * 0.1, ease }}
                className="relative pl-9 lg:pl-0 lg:pt-10"
              >
                <span
                  aria-hidden
                  className={`absolute left-0 top-[1px] h-[15px] w-[15px] border-2 lg:top-0 ${
                    first ? 'border-[#14181d] bg-bla-lime' : 'border-[#14181d]/40 bg-[#f8f6f0]'
                  }`}
                />
                <div className="flex items-center gap-3">
                  <Mono className={first ? 'text-[#14181d]' : 'text-[#14181d]/45'}>{p.index}</Mono>
                  <span
                    className={`rounded-[2px] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${
                      first ? 'bg-[#14181d] text-bla-lime' : 'bg-[#14181d]/[0.06] text-[#14181d]/60'
                    }`}
                  >
                    {p.when[lang]}
                  </span>
                </div>
                <div
                  className={`mt-4 flex h-[calc(100%-2.75rem)] flex-col border p-6 ${
                    first ? 'border-[#14181d] bg-[#14181d] text-white' : 'border-[#14181d]/12 bg-white'
                  }`}
                >
                  <h3 className="font-host text-[1.5rem] font-medium leading-tight tracking-[-0.015em]">{p.title[lang]}</h3>
                  <p
                    className={`mt-2 font-host ${
                      first ? 'text-[1.25rem] font-light text-bla-lime' : 'text-[14px] text-[#14181d]/50'
                    }`}
                  >
                    <span className={first ? 'whitespace-nowrap' : undefined}>{p.price[lang]}</span>
                    {first && (
                      <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-white/45">
                        {lang === 'en' ? 'fixed price after intake · excl. VAT' : 'vaste prijs na intake · excl. btw'}
                      </span>
                    )}
                  </p>
                  {first && (
                    <p className="mt-4 border-l-2 border-bla-lime pl-3 font-host text-[13px] leading-snug text-white/80">
                      {lang === 'en'
                        ? 'Including one retest within 3 months, so you know the fixes hold.'
                        : 'Inclusief één hertest binnen 3 maanden, zodat je weet dat de fixes werken.'}
                    </p>
                  )}
                  <p className={`mt-4 font-host text-[15px] leading-relaxed ${first ? 'text-white/65' : 'text-[#14181d]/65'}`}>
                    {p.body[lang]}
                  </p>
                  <ul className={`mt-5 flex-1 space-y-2.5 border-t pt-5 ${first ? 'border-white/10' : 'border-[#14181d]/10'}`}>
                    {p.items.map((it) => (
                      <li key={it.nl} className="flex items-start gap-3 font-host text-[14px] leading-snug">
                        <span
                          aria-hidden
                          className={`mt-[6px] h-[5px] w-[5px] shrink-0 ${first ? 'bg-bla-lime' : 'bg-[#14181d]/40'}`}
                        />
                        <span className={first ? 'text-white/85' : 'text-[#14181d]/80'}>{it[lang]}</span>
                      </li>
                    ))}
                  </ul>
                  {first && (
                    <div className="mt-6">
                      <VibeCheckRequest lang={lang} source="vibe-check-process" fullWidth size="sm" />
                    </div>
                  )}
                </div>
              </motion.li>
            );
          })}
        </ol>

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden border border-[#14181d]/12 bg-[#14181d]/12 md:mt-14 md:grid-cols-2">
          <div className="bg-white p-6 md:p-8">
            <Mono className="text-[#14181d]/45">{lang === 'en' ? 'What we need to start' : 'Wat we nodig hebben om te starten'}</Mono>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {NEEDS.map((n, i) => (
                <li key={n.nl} className="flex items-start gap-3 font-host text-[15px] leading-snug text-[#14181d]/80">
                  <span className="mt-[1px] font-mono text-[11px] text-[#14181d]/40">{String(i + 1).padStart(2, '0')}</span>
                  {n[lang]}
                </li>
              ))}
            </ul>
            <p className="mt-5 font-host text-sm text-[#14181d]/55">
              {lang === 'en'
                ? 'We start as soon as permission is signed and the accounts work. Usually within a week.'
                : 'We starten zodra de toestemming is getekend en de accounts werken. Meestal binnen een week.'}
            </p>
          </div>
          <div className="bg-[#f1ede4] p-6 md:p-8">
            <Mono className="text-[#14181d]/45">{lang === 'en' ? 'Discreet, with your IT team' : 'Discreet, samen met je IT-team'}</Mono>
            <p className="mt-5 font-host text-lg leading-snug text-[#14181d] md:text-xl">
              {lang === 'en'
                ? 'We partner with your existing IT team, not around it.'
                : 'We werken samen met je bestaande IT-team, niet eromheen.'}
            </p>
            <p className="mt-3 font-host text-[15px] leading-relaxed text-[#14181d]/65">
              {lang === 'en'
                ? 'Findings go only to the people you choose. No blame, just a plan everyone can work with. Confidentiality is standard in every engagement.'
                : 'Bevindingen gaan alleen naar wie jij aanwijst. Geen schuldvraag, wel een plan waar iedereen mee verder kan. Geheimhouding zit standaard in de opdracht.'}
            </p>
          </div>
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
          index="05"
          label={lang === 'en' ? 'Who checks' : 'Wie checkt'}
          meta={lang === 'en' ? 'building × security' : 'bouwen × security'}
          tone="light"
        />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-host text-[2.4rem] font-light leading-[0.95] tracking-[-0.035em] md:text-[4.25rem]">
              {lang === 'en' ? 'We build with AI every day. ' : 'We bouwen elke dag met AI. '}
              <span className="font-medium">{lang === 'en' ? 'So we know where the risks are.' : 'Dus we weten waar de risico’s zitten.'}</span>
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
                    nl: 'Zoekt het lek, zegt eerlijk wat slim is, en lost het op.',
                    en: 'Hunts for the leak, says honestly what’s smart, and fixes it.',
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
            <article className="border border-[#14181d]/12 bg-white">
              <div className="p-6">
                <div className="flex items-center gap-4">
                  <Image
                    src="/img/jesse-profile.png"
                    alt="Jesse Sander"
                    width={160}
                    height={160}
                    className="h-20 w-20 shrink-0 object-cover object-[50%_25%]"
                  />
                  <div>
                    <h3 className="font-host text-xl font-medium">Jesse Sander</h3>
                    <p className="mt-1 font-host text-[14px] text-[#14181d]/65">Security lead · cloud & AI</p>
                  </div>
                </div>
                <p className="mt-4 font-host text-[15px] leading-relaxed text-[#14181d]/70">
                  {lang === 'en'
                    ? 'Experienced security expert with deep knowledge of cloud, software and AI. Leads every Vibe Check personally.'
                    : 'Ervaren security expert met brede kennis van cloud, software en AI. Doet elke Vibe Check persoonlijk.'}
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
          index="06"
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
      <WhyNow lang={lang} />
      <Press lang={lang} />
      <Incidents lang={lang} />
      <Process lang={lang} />
      <Who lang={lang} />
      <Faq lang={lang} />
    </>
  );
}
