'use client';

/**
 * Lead entry for the Vibe Check. A button opens a stepped dialog with two routes:
 *
 *  - Free pre-scan: built with (optional), domain + explicit, scoped consent to scan it from the outside,
 *    then contact details, then plan the moment to go through the results together.
 *  - Exploratory call: one-tap questions (built with, stage, data), then contact details.
 *
 * Low commitment first, details last. Submissions go to /api/vibe-check
 * (Neon insights + mail to the team). The consent text is versioned so the
 * team can prove what was agreed to before running a scan.
 */

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, HelpCircle, Loader2, MessagesSquare, Plus, Radar, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { getAttribution, getRef } from '@/lib/attribution';
import { trackLeadConversion } from '@/lib/consent';
import { getSiteVisitorId } from '@/components/SiteInsightsTracker';
import { CornerMarks, Mono } from './Instrument';
import { PRESCAN_CONSENT_VERSION, emailMatchesDomain, normalizeDomain } from '@/lib/vibe-check';

type Lang = 'nl' | 'en';
type Status = 'idle' | 'sending' | 'done' | 'error';
export type VibeCheckPath = 'prescan' | 'call';
type Step = 'choose' | 'scope' | 'built' | 'stakes' | 'contact';

const CALENDLY_URL = 'https://calendly.com/team-blablabuild/30min';
const MAIL = 'team@blablabuild.com';

const FLOW: Record<VibeCheckPath, Step[]> = {
  prescan: ['choose', 'built', 'scope', 'contact'],
  call: ['choose', 'built', 'stakes', 'contact'],
};

const COPY = {
  nl: {
    trigger: { prescan: 'Start gratis pre-scan', call: 'Plan een verkenningsgesprek', any: 'Check je app of website' },
    kicker: 'Vibe Check',
    step: (n: number, total: number) => `Stap ${n} van ${total}`,
    chooseTitle: 'Hoe wil je beginnen?',
    chooseSub: 'Allebei gratis en zonder verplichtingen.',
    paths: {
      prescan: {
        label: 'Gratis pre-scan',
        body: 'Vul je domein in. Wij kijken van buitenaf mee en bespreken de bevindingen samen met je.',
        meta: 'Resultaat in ±2 werkdagen · 30 min bespreken',
      },
      call: {
        label: 'Verkenningsgesprek',
        body: 'Eerst even sparren over je app, website of plannen? Drie korte vragen en we plannen een gesprek.',
        meta: '30 min · online',
      },
    },
    scopeTitle: 'Welk domein mogen we scannen?',
    scopeConfirm: (d: string) => `Mogen we ${d} bekijken?`,
    domain: 'Domein van je app of website',
    domainPh: 'jouwbedrijf.nl',
    domainInvalid: 'Vul een geldig domein in, bijv. jouwbedrijf.nl.',
    weDo: 'Wat we doen',
    weDoItems: [
      'Kijken wat je app of website publiek laat zien, zoals iedere bezoeker',
      'Zoeken naar open databases en sleutels in de browsercode',
      'Softwareversies, certificaat en beveiligingsinstellingen checken',
    ],
    weDont: 'Wat we niet doen',
    weDontItems: [
      'Inloggen, wachtwoorden proberen of gegevens wijzigen',
      'Je app of website belasten, platleggen of aanvallen',
      'Gevonden gegevens bewaren of met anderen delen',
    ],
    consentAuth: 'Ik ben bevoegd om namens de eigenaar van dit domein toestemming te geven.',
    consentScan:
      'Ik geef blablabuild toestemming om dit domein eenmalig van buitenaf te scannen, binnen de grenzen hierboven.',
    consentMissing: 'Vink beide vakjes aan om de pre-scan aan te vragen.',
    q1: 'Waarmee is jullie app of website gebouwd?',
    q1For: (d: string) => `Waarmee is ${d} gebouwd?`,
    q1Sub: 'Tik aan wat je hebt gebruikt. Meer dan één mag.',
    otherLabel: 'Welke tool of welk platform?',
    otherPh: 'Bijv. WordPress, Webflow of maatwerk',
    skip: 'Overslaan',
    q2: 'Wat staat er op het spel?',
    stage: 'Waar staat het project nu?',
    data: 'Welke gegevens gaan erdoorheen?',
    multi: 'meerdere mogelijk',
    next: 'Volgende',
    back: 'Terug',
    contactTitle: { prescan: 'Naar wie sturen we de uitnodiging?', call: 'Waar mogen we je bereiken?' },
    contactIntro: {
      prescan:
        'We checken eerst of het domein bij jullie hoort. Gebruik daarom bij voorkeur een e-mailadres op hetzelfde domein.',
      call: 'Je hoort binnen één werkdag van ons om een moment te plannen.',
    },
    name: 'Naam',
    email: 'Zakelijk e-mailadres',
    role: 'Functie',
    notes: { prescan: 'Waar moeten we extra op letten?', call: 'Waar wil je het over hebben?' },
    optional: 'optioneel',
    notesPh: {
      prescan: 'Bijv. een testaccount is beschikbaar, of: de app draait op Supabase.',
      call: 'Bijv. we bouwen veel met Lovable en willen weten of dat veilig genoeg is.',
    },
    domainMismatch: (d: string) =>
      `Je e-mailadres hoort niet bij ${d}. Prima, maar dan vragen we je eerst te bevestigen dat jullie eigenaar zijn.`,
    submit: { prescan: 'Vraag gratis pre-scan aan', call: 'Verstuur' },
    sending: 'Versturen…',
    privacy: {
      prescan:
        'We leggen je toestemming vast (tijdstip en IP-adres) en gebruiken je gegevens alleen voor deze scan en het gesprek erover.',
      call: 'We gebruiken je gegevens alleen om contact op te nemen over deze aanvraag.',
    },
    signalTitle: 'Eerste indruk',
    signal: {
      high: 'Live, met gevoelige gegevens. Hier zit het meeste risico, en de meeste winst.',
      mid: 'Er gaan echte gegevens doorheen. Een check voorkomt verrassingen.',
      low: 'Nog vroeg. Het goede moment om het meteen goed in te richten.',
    },
    done: {
      prescan: {
        title: 'Pre-scan aangevraagd.',
        steps: [
          { t: 'Vandaag', d: 'We checken of het domein bij jullie hoort. Soms vragen we om een korte bevestiging.' },
          { t: '±2 werkdagen', d: 'We voeren de scan uit en zetten de bevindingen op een rij.' },
          { t: 'Bespreking', d: '30 minuten samen door de resultaten: wat het betekent en wat eerst moet.' },
        ],
        cta: 'Plan alvast het bespreekmoment',
        ctaSub: 'Kies een moment over twee werkdagen of later.',
      },
      call: {
        title: 'Ontvangen.',
        steps: [{ t: 'Binnen één werkdag', d: 'We nemen contact op om een moment te plannen.' }],
        cta: 'Liever meteen een moment prikken?',
        ctaSub: '',
      },
    },
    calendly: 'Open agenda',
    close: 'Sluiten',
    error: 'Versturen lukte niet. Probeer het opnieuw of mail ons op',
    invalid: 'Vul je naam en een geldig e-mailadres in.',
  },
  en: {
    trigger: { prescan: 'Start free pre-scan', call: 'Book an exploratory call', any: 'Check your app or website' },
    kicker: 'Vibe Check',
    step: (n: number, total: number) => `Step ${n} of ${total}`,
    chooseTitle: 'How would you like to start?',
    chooseSub: 'Both free, no strings attached.',
    paths: {
      prescan: {
        label: 'Free pre-scan',
        body: 'Enter your domain. We take a look from the outside and go through the findings with you.',
        meta: 'Result in ±2 working days · 30 min review',
      },
      call: {
        label: 'Exploratory call',
        body: 'Want to talk through your app, website or plans first? Three quick questions and we schedule a call.',
        meta: '30 min · online',
      },
    },
    scopeTitle: 'Which domain may we scan?',
    scopeConfirm: (d: string) => `May we take a look at ${d}?`,
    domain: 'Domain of your app or website',
    domainPh: 'yourcompany.com',
    domainInvalid: 'Please enter a valid domain, e.g. yourcompany.com.',
    weDo: 'What we do',
    weDoItems: [
      'Look at what your app or website shows publicly, like any visitor',
      'Search for open databases and keys in the browser code',
      'Check software versions, certificate and security settings',
    ],
    weDont: 'What we don’t do',
    weDontItems: [
      'Log in, try passwords or change any data',
      'Load, take down or attack your app or website',
      'Keep any data we find or share it with others',
    ],
    consentAuth: 'I am authorised to give consent on behalf of the owner of this domain.',
    consentScan: 'I give blablabuild permission to scan this domain once from the outside, within the limits above.',
    consentMissing: 'Please tick both boxes to request the pre-scan.',
    q1: 'What did you build it with?',
    q1For: (d: string) => `What did you build ${d} with?`,
    q1Sub: 'Tap what you used. More than one is fine.',
    otherLabel: 'Which tool or platform?',
    otherPh: 'E.g. WordPress, Webflow or custom code',
    skip: 'Skip',
    q2: 'What’s at stake?',
    stage: 'Where is the project right now?',
    data: 'What data goes through it?',
    multi: 'pick any',
    next: 'Next',
    back: 'Back',
    contactTitle: { prescan: 'Who should we send the invite to?', call: 'Where can we reach you?' },
    contactIntro: {
      prescan: 'We first check that the domain is yours, so ideally use an email address on the same domain.',
      call: 'You’ll hear from us within one working day to schedule a time.',
    },
    name: 'Name',
    email: 'Work email',
    role: 'Role',
    notes: { prescan: 'Anything we should pay extra attention to?', call: 'What would you like to discuss?' },
    optional: 'optional',
    notesPh: {
      prescan: 'E.g. a test account is available, or: the app runs on Supabase.',
      call: 'E.g. we build a lot with Lovable and want to know if that’s safe enough.',
    },
    domainMismatch: (d: string) =>
      `Your email isn’t on ${d}. That’s fine, but we’ll first ask you to confirm you own it.`,
    submit: { prescan: 'Request free pre-scan', call: 'Send' },
    sending: 'Sending…',
    privacy: {
      prescan:
        'We record your consent (time and IP address) and only use your details for this scan and the conversation about it.',
      call: 'We only use your details to get back to you about this request.',
    },
    signalTitle: 'First impression',
    signal: {
      high: 'Live, with sensitive data. That’s where most of the risk is, and most of the gain.',
      mid: 'Real data flows through it. A check prevents surprises.',
      low: 'Still early. The right moment to set it up properly from the start.',
    },
    done: {
      prescan: {
        title: 'Pre-scan requested.',
        steps: [
          { t: 'Today', d: 'We check that the domain is yours. Sometimes we ask for a quick confirmation.' },
          { t: '±2 working days', d: 'We run the scan and put the findings together.' },
          { t: 'Review', d: '30 minutes going through the results together: what it means and what comes first.' },
        ],
        cta: 'Book the review now',
        ctaSub: 'Pick a time two working days from now or later.',
      },
      call: {
        title: 'Received.',
        steps: [{ t: 'Within one working day', d: 'We get in touch to schedule a time.' }],
        cta: 'Rather pick a time right away?',
        ctaSub: '',
      },
    },
    calendly: 'Open calendar',
    close: 'Close',
    error: 'Sending failed. Please try again or email us at',
    invalid: 'Please fill in your name and a valid email address.',
  },
} as const;

type Opt = { id: string; logo?: string; label: { nl: string; en: string } };

const BUILT: Opt[] = [
  { id: 'lovable', logo: 'lovable', label: { nl: 'Lovable', en: 'Lovable' } },
  { id: 'bolt', logo: 'bolt', label: { nl: 'Bolt', en: 'Bolt' } },
  { id: 'cursor', logo: 'cursor', label: { nl: 'Cursor', en: 'Cursor' } },
  { id: 'claude-code', logo: 'claude-code', label: { nl: 'Claude Code', en: 'Claude Code' } },
  { id: 'codex', logo: 'codex', label: { nl: 'Codex', en: 'Codex' } },
  { id: 'replit', logo: 'replit', label: { nl: 'Replit', en: 'Replit' } },
  { id: 'v0', logo: 'v0', label: { nl: 'v0', en: 'v0' } },
  { id: 'other', label: { nl: 'Anders', en: 'Other' } },
  { id: 'unknown', label: { nl: 'Weet ik niet', en: 'Not sure' } },
];

/** These logos already spell the name, so the label is for screen readers only. */
const WORDMARKS = new Set(['bolt', 'v0']);

const STAGE: Opt[] = [
  { id: 'live-customers', label: { nl: 'Live, met klanten', en: 'Live, with customers' } },
  { id: 'live-internal', label: { nl: 'Intern in gebruik', en: 'Used internally' } },
  { id: 'building', label: { nl: 'Nog in ontwikkeling', en: 'Still being built' } },
];

const DATA: Opt[] = [
  { id: 'personal', label: { nl: 'Persoonsgegevens', en: 'Personal data' } },
  { id: 'payments', label: { nl: 'Betalingen', en: 'Payments' } },
  { id: 'logins', label: { nl: 'Accounts en logins', en: 'Accounts and logins' } },
  { id: 'business', label: { nl: 'Bedrijfsgevoelige data', en: 'Confidential business data' } },
  { id: 'none', label: { nl: 'Niets gevoeligs', en: 'Nothing sensitive' } },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function riskLevel(stage: string, data: string[]): 'high' | 'mid' | 'low' {
  const sensitive = data.some((d) => d !== 'none');
  if (stage === 'live-customers' && sensitive) return 'high';
  if (stage.startsWith('live') || sensitive) return 'mid';
  return 'low';
}

function track(name: string, props: Record<string, unknown>) {
  try {
    trackEvent(name, props);
  } catch (_) {
    // analytics must never block the ui
  }
}

const inputCls =
  'mt-1.5 block w-full rounded-[3px] border border-white/12 bg-white/[0.04] px-3.5 py-2.5 font-host text-[15px] text-white placeholder:text-white/30 outline-none transition-colors focus:border-bla-lime/70 focus:bg-white/[0.06]';

function Label({ htmlFor, text, optional }: { htmlFor: string; text: string; optional?: string }) {
  return (
    <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-3 font-host text-[13px] text-white/70">
      <span>{text}</span>
      {optional && <Mono className="text-white/30">{optional}</Mono>}
    </label>
  );
}

function Box({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border ${
        checked ? 'border-bla-lime bg-bla-lime text-bla-dark' : 'border-white/25'
      }`}
    >
      {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
    </span>
  );
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex min-h-[42px] items-center gap-2 rounded-[3px] border px-3.5 py-2 text-left font-host text-[14px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bla-lime ${
        selected
          ? 'border-bla-lime bg-bla-lime/10 text-white'
          : 'border-white/12 bg-white/[0.03] text-white/75 hover:border-white/30 hover:text-white'
      }`}
    >
      <Box checked={selected} />
      {children}
    </button>
  );
}

/** Logo tile. The mark sits in a fixed-height row, so every tile lines up whatever the logo's shape. */
function ToolTile({ opt, lang, selected, typed, onClick }: { opt: Opt; lang: Lang; selected: boolean; typed?: string; onClick: () => void }) {
  const wordmark = !!opt.logo && WORDMARKS.has(opt.logo);
  const Icon = opt.id === 'other' ? Plus : HelpCircle;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`relative flex h-[92px] min-w-0 flex-col items-center justify-center gap-2.5 rounded-[3px] border px-2 font-host text-[13px] leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bla-lime sm:text-[14px] ${
        selected
          ? 'border-bla-lime bg-bla-lime/10 text-white'
          : 'border-white/12 bg-white/[0.03] text-white/75 hover:border-white/35 hover:text-white'
      }`}
    >
      {selected && (
        <span aria-hidden className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-[2px] bg-bla-lime text-bla-dark">
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
      )}
      <span className="flex h-7 items-center justify-center">
        {opt.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/img/tools/${opt.logo}.svg`} alt="" className={wordmark ? 'h-6 w-auto' : 'h-7 w-7'} />
        ) : (
          <Icon aria-hidden className="h-6 w-6 text-white/60" strokeWidth={1.5} />
        )}
      </span>
      <span className={wordmark ? 'sr-only' : 'block w-full truncate py-0.5 text-center'}>{typed || opt.label[lang]}</span>
    </button>
  );
}

function Consent({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 font-host text-[14px] leading-snug text-white/80">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="mt-[3px] rounded-[2px] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bla-lime">
        <Box checked={checked} />
      </span>
      <span>{children}</span>
    </label>
  );
}

export default function VibeCheckRequest({
  lang,
  source,
  size = 'md',
  fullWidth = false,
  defaultOpen = false,
  path: initialPath,
  label,
  variant = 'primary',
  trigger = 'button',
  compact = false,
  onLime = false,
}: {
  lang: Lang;
  source: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  /** Open the dialog on mount. Used by the preview route to iterate on the form. */
  defaultOpen?: boolean;
  /** Skip the choice screen and start in this route. */
  path?: VibeCheckPath;
  /** Override the trigger text. */
  label?: string;
  variant?: 'primary' | 'secondary';
  /** 'domain': a domain field plus button instead of only a button. Use with path="prescan". */
  trigger?: 'button' | 'domain';
  /** Ask only name and email in the last step. */
  compact?: boolean;
  /** The trigger sits on the lime ground: ink button, white field. */
  onLime?: boolean;
}) {
  const c = COPY[lang];
  const reduce = useReducedMotion();
  const uid = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<'' | 'invalid' | 'domain' | 'consent'>('');
  const [path, setPath] = useState<VibeCheckPath>(initialPath || 'prescan');
  const [step, setStep] = useState<Step>(initialPath ? FLOW[initialPath][1] : 'choose');
  const [domainInput, setDomainInput] = useState('');
  const [consentAuth, setConsentAuth] = useState(false);
  const [consentScan, setConsentScan] = useState(false);
  const [built, setBuilt] = useState<string[]>([]);
  const [builtOther, setBuiltOther] = useState('');
  const [stage, setStage] = useState('');
  const [data, setData] = useState<string[]>([]);
  const [email, setEmail] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  // Each step's heading takes focus when it mounts, so screen readers announce the new step.
  const focusOnMount = useCallback((el: HTMLHeadingElement | null) => el?.focus({ preventScroll: true }), []);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, textarea, select')
      ).filter((el) => el.tabIndex !== -1 && !el.classList.contains('sr-only'));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const reset = () => {
    setPath(initialPath || 'prescan');
    setStep(initialPath ? FLOW[initialPath][1] : 'choose');
    // With a domain trigger the visitor just typed the next domain; keep it.
    if (trigger !== 'domain') setDomainInput('');
    setConsentAuth(false);
    setConsentScan(false);
    setBuilt([]);
    setBuiltOther('');
    setStage('');
    setData([]);
    setEmail('');
  };

  const onOpen = () => {
    if (status === 'done') reset();
    setStatus('idle');
    setError('');
    setOpen(true);
    track('vibe_check_form_opened', { source, path: initialPath || 'choose' });
  };

  const toggle = (list: string[], set: (v: string[]) => void, id: string, exclusive?: string) => {
    if (list.includes(id)) return set(list.filter((x) => x !== id));
    if (id === exclusive) return set([id]);
    set([...list.filter((x) => x !== exclusive), id]);
  };

  const flow = FLOW[path];
  const idx = flow.indexOf(step);
  // When the route was preset, the choice screen is skipped and not counted.
  const shown = initialPath ? flow.slice(1) : flow;
  const stepNo = shown.indexOf(step) + 1;
  const domain = normalizeDomain(domainInput);
  // The domain was already entered on the page itself, so don't ask for it twice.
  const domainGiven = trigger === 'domain' && !!domain;
  const level = riskLevel(stage, data);
  const mismatch = path === 'prescan' && !!domain && EMAIL_RE.test(email) && !emailMatchesDomain(email, domain);

  const goTo = (s: Step) => {
    setError('');
    setStep(s);
    track('vibe_check_form_step', { source, path, step: s });
  };
  const next = () => {
    if (step === 'scope') {
      if (!domain) return setError('domain');
      if (!consentAuth || !consentScan) return setError('consent');
    }
    goTo(flow[idx + 1]);
  };
  const back = () => goTo(flow[idx - 1]);
  const choose = (p: VibeCheckPath) => {
    setPath(p);
    setError('');
    setStep(FLOW[p][1]);
    track('vibe_check_form_path', { source, path: p });
  };

  // What someone typed under "other" replaces the bare "other", so the team reads the real name.
  const otherNames = built.includes('other') ? builtOther.split(',').map((t) => t.trim()).filter(Boolean) : [];
  const builtAnswer = otherNames.length ? [...built.filter((b) => b !== 'other'), ...otherNames] : built;
  const pickTool = (id: string) => {
    toggle(built, setBuilt, id, 'unknown');
    if (id === 'other' && !built.includes('other')) {
      requestAnimationFrame(() => {
        const el = document.getElementById(`${uid}-other`);
        el?.focus({ preventScroll: true });
        el?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      });
    }
  };

  const canNext =
    step === 'built' ? path === 'prescan' || built.length > 0 : step === 'stakes' ? !!stage && data.length > 0 : true;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (!form.name?.trim() || !EMAIL_RE.test(form.email?.trim() || '')) {
      setError('invalid');
      return;
    }
    setError('');
    setStatus('sending');
    try {
      const res = await fetch('/api/vibe-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          kind: path,
          built: builtAnswer,
          ...(path === 'prescan'
            ? { domain, consent: consentAuth && consentScan, consentVersion: PRESCAN_CONSENT_VERSION }
            : { stage, data, risk: level }),
          lang,
          source,
          attribution: getAttribution(),
          ref: getRef(),
          visitorId: getSiteVisitorId(),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { leadId } = await res.json().catch(() => ({ leadId: undefined }));
      setStatus('done');
      trackLeadConversion(path, leadId);
      track('vibe_check_form_submitted', { source, path, has_message: !!form.message?.trim(), domain_match: !mismatch });
    } catch {
      setStatus('error');
      track('vibe_check_form_failed', { source, path });
    }
  };

  const sizeClasses = size === 'sm' ? 'h-10 px-4 text-sm' : 'h-12 px-5 text-sm md:h-[52px] md:px-6 md:text-[15px]';
  const primaryBtn =
    'group inline-flex h-12 flex-1 items-center justify-center gap-2.5 rounded-[3px] bg-bla-lime font-host text-[15px] font-medium text-bla-dark transition-all hover:bg-bla-lime/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bla-lime disabled:cursor-not-allowed disabled:opacity-40';
  const backBtn =
    'inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-white/12 px-4 font-host text-sm text-white/70 transition-colors hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-bla-lime';
  const headingCls = 'font-host text-[1.5rem] font-light leading-tight tracking-[-0.02em] outline-none md:text-[1.75rem]';
  const stepAnim = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, x: 16 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -16 } };
  const pad = 'px-5 pb-6 pt-6 md:px-7 md:pb-8';

  const nav = (nextLabel?: string, disabled?: boolean, type: 'button' | 'submit' = 'button', quiet = false) => (
    <div className="mt-8 flex gap-3">
      {(idx > 1 || (idx === 1 && !initialPath)) && (
        <button type="button" onClick={back} className={backBtn} aria-label={c.back}>
          <ArrowLeft aria-hidden className="h-4 w-4" />
        </button>
      )}
      <button
        type={type}
        disabled={disabled || status === 'sending'}
        onClick={type === 'button' ? next : undefined}
        className={quiet ? `group flex-1 ${backBtn}` : primaryBtn}
      >
        {status === 'sending' ? (
          <>
            <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
            {c.sending}
          </>
        ) : (
          <>
            {nextLabel || c.next}
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </button>
    </div>
  );

  const errorLine = (text: ReactNode) => (
    <p role="alert" className="mt-5 border-l-2 border-[#ff6b5b] pl-3 font-host text-sm text-white/80">
      {text}
    </p>
  );

  const done = c.done[path];
  const progress = status === 'done' ? 1 : stepNo / shown.length;

  const dialog = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="vc-request"
          className="fixed inset-0 z-[10000] flex items-end justify-center md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div aria-hidden onClick={close} className="absolute inset-0 bg-black/70 backdrop-blur-[3px]" />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${uid}-title`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full overflow-y-auto overflow-x-hidden rounded-t-[6px] border border-white/12 bg-[#0d1015] text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] md:max-w-[560px] md:rounded-[4px]"
          >
            <span aria-hidden className="hidden md:contents">
              <CornerMarks size={10} />
            </span>
            <div className="sticky top-0 z-10 border-b border-white/10 bg-[#0d1015]">
              <div className="flex items-center justify-between px-5 py-3.5 md:px-7">
                <span className="flex items-center gap-2.5">
                  <span aria-hidden className="h-[6px] w-[6px] bg-bla-lime" />
                  <Mono className="text-white/55">
                    {step === 'choose' ? c.kicker : c.paths[path].label}
                    {status !== 'done' && step !== 'choose' && (
                      <span className="text-white/35"> · {c.step(stepNo, shown.length)}</span>
                    )}
                  </Mono>
                </span>
                <button
                  type="button"
                  onClick={close}
                  aria-label={c.close}
                  className="-mr-2 inline-flex h-9 w-9 items-center justify-center rounded-[3px] text-white/60 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-bla-lime"
                >
                  <X aria-hidden className="h-4 w-4" />
                </button>
              </div>
              <div aria-hidden className="h-[2px] w-full bg-white/[0.06]">
                <motion.div
                  className="h-full bg-bla-lime"
                  initial={false}
                  animate={{ width: `${(step === 'choose' && status !== 'done' ? 0.08 : progress) * 100}%` }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>

            {status === 'done' ? (
              <div className="px-5 py-10 md:px-7 md:py-12">
                <span className="inline-flex h-11 w-11 items-center justify-center bg-bla-lime text-bla-dark">
                  <Check aria-hidden className="h-5 w-5" />
                </span>
                <h2
                  id={`${uid}-title`}
                  ref={focusOnMount}
                  tabIndex={-1}
                  className="mt-6 font-host text-[1.75rem] font-light leading-tight tracking-[-0.02em] outline-none"
                >
                  {done.title}
                </h2>
                {path === 'prescan' && domain && <Mono className="mt-2 block text-white/45">{domain}</Mono>}
                <ol className="mt-6 space-y-4" role="status">
                  {done.steps.map((s, i) => (
                    <li key={s.t} className="flex gap-4">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border border-white/15 font-mono text-[11px] text-white/60">
                        {i + 1}
                      </span>
                      <span>
                        <span className="block font-host text-[15px] font-medium text-white">{s.t}</span>
                        <span className="mt-0.5 block font-host text-[14px] leading-snug text-white/60">{s.d}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="font-host text-sm text-white/80">{done.cta}</p>
                  {done.ctaSub && <p className="mt-1 font-host text-[13px] text-white/45">{done.ctaSub}</p>}
                  <a
                    href={CALENDLY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track('vibe_check_form_calendly', { source, path })}
                    className={`mt-4 inline-flex h-11 items-center gap-2 rounded-[3px] px-4 font-host text-sm transition-colors ${
                      path === 'prescan'
                        ? 'bg-bla-lime font-medium text-bla-dark hover:bg-bla-lime/90'
                        : 'border border-white/15 text-white hover:border-white/40 hover:bg-white/5'
                    }`}
                  >
                    {c.calendly}
                    <ArrowUpRight aria-hidden className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                {step === 'choose' && (
                  <motion.div key="choose" {...stepAnim} transition={{ duration: 0.2 }} className={pad}>
                    <h2 id={`${uid}-title`} ref={focusOnMount} tabIndex={-1} className={headingCls}>
                      {c.chooseTitle}
                    </h2>
                    <p className="mt-2 font-host text-[15px] leading-relaxed text-white/55">{c.chooseSub}</p>
                    <div className="mt-6 grid gap-3">
                      {(['prescan', 'call'] as const).map((p) => {
                        const o = c.paths[p];
                        const Icon = p === 'prescan' ? Radar : MessagesSquare;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => choose(p)}
                            className={`group relative flex items-start gap-4 rounded-[3px] border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bla-lime md:p-5 ${
                              p === 'prescan'
                                ? 'border-bla-lime/50 bg-bla-lime/[0.06] hover:border-bla-lime'
                                : 'border-white/12 bg-white/[0.03] hover:border-white/30'
                            }`}
                          >
                            <span
                              aria-hidden
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] ${
                                p === 'prescan' ? 'bg-bla-lime text-bla-dark' : 'bg-white/10 text-white'
                              }`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="font-host text-[17px] font-medium text-white">{o.label}</span>
                              </span>
                              <span className="mt-1 block font-host text-[14px] leading-snug text-white/65">{o.body}</span>
                              <Mono className="mt-2 block text-white/35">{o.meta}</Mono>
                            </span>
                            <ArrowRight
                              aria-hidden
                              className="mt-2.5 h-4 w-4 shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                            />
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-5 font-host text-[13px] text-white/40">
                      {lang === 'en' ? 'Prefer email? ' : 'Liever mailen? '}
                      <a href={`mailto:${MAIL}`} className="underline underline-offset-2 hover:text-white/70">
                        {MAIL}
                      </a>
                    </p>
                  </motion.div>
                )}

                {step === 'scope' && (
                  <motion.div key="scope" {...stepAnim} transition={{ duration: 0.2 }} className={pad}>
                    <h2 id={`${uid}-title`} ref={focusOnMount} tabIndex={-1} className={`${headingCls} [overflow-wrap:anywhere]`}>
                      {domainGiven ? c.scopeConfirm(domain) : c.scopeTitle}
                    </h2>
                    <div className="mt-6" hidden={domainGiven}>
                      <Label htmlFor={`${uid}-domain`} text={c.domain} />
                      <input
                        id={`${uid}-domain`}
                        value={domainInput}
                        onChange={(e) => {
                          setDomainInput(e.target.value);
                          if (error) setError('');
                        }}
                        onBlur={() => domainInput && !domain && setError('domain')}
                        inputMode="url"
                        autoComplete="url"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder={c.domainPh}
                        aria-invalid={error === 'domain'}
                        className={inputCls}
                      />
                      {domain && domain !== domainInput.trim().toLowerCase() && (
                        <Mono className="mt-1.5 block text-white/40">→ {domain}</Mono>
                      )}
                    </div>

                    <div className="mt-6 grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2">
                      {[
                        { h: c.weDo, items: c.weDoItems, ok: true },
                        { h: c.weDont, items: c.weDontItems, ok: false },
                      ].map((col) => (
                        <div key={col.h} className="bg-[#0d1015] p-4">
                          <Mono className={col.ok ? 'text-bla-lime' : 'text-white/45'}>{col.h}</Mono>
                          <ul className="mt-2.5 space-y-2">
                            {col.items.map((t) => (
                              <li key={t} className="flex gap-2.5 font-host text-[13.5px] leading-snug text-white/75">
                                {col.ok ? (
                                  <Check aria-hidden className="mt-[2px] h-3.5 w-3.5 shrink-0 text-bla-lime" />
                                ) : (
                                  <X aria-hidden className="mt-[2px] h-3.5 w-3.5 shrink-0 text-white/40" />
                                )}
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 space-y-3">
                      <Consent
                        checked={consentAuth}
                        onChange={(v) => {
                          setConsentAuth(v);
                          if (error === 'consent') setError('');
                        }}
                      >
                        {c.consentAuth}
                      </Consent>
                      <Consent
                        checked={consentScan}
                        onChange={(v) => {
                          setConsentScan(v);
                          if (error === 'consent') setError('');
                        }}
                      >
                        {c.consentScan}
                      </Consent>
                    </div>

                    {error === 'domain' && errorLine(c.domainInvalid)}
                    {error === 'consent' && errorLine(c.consentMissing)}
                    {nav()}
                  </motion.div>
                )}

                {step === 'built' && (
                  <motion.div key="built" {...stepAnim} transition={{ duration: 0.2 }} className={pad}>
                    <h2 id={`${uid}-title`} ref={focusOnMount} tabIndex={-1} className={`${headingCls} [overflow-wrap:anywhere]`}>
                      {path === 'prescan' && domainGiven ? c.q1For(domain) : c.q1}
                    </h2>
                    <p className="mt-2 font-host text-[15px] leading-relaxed text-white/60">{c.q1Sub}</p>
                    <div className="mt-6 grid grid-cols-3 gap-2" role="group" aria-label={c.q1}>
                      {BUILT.map((o) => (
                        <ToolTile
                          key={o.id}
                          opt={o}
                          lang={lang}
                          selected={built.includes(o.id)}
                          typed={o.id === 'other' && otherNames.length ? otherNames[0] + (otherNames.length > 1 ? ` +${otherNames.length - 1}` : '') : undefined}
                          onClick={() => pickTool(o.id)}
                        />
                      ))}
                    </div>
                    {built.includes('other') && (
                      <div className="mt-5">
                        <Label htmlFor={`${uid}-other`} text={c.otherLabel} />
                        <input
                          id={`${uid}-other`}
                          value={builtOther}
                          onChange={(e) => setBuiltOther(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key !== 'Enter') return;
                            e.preventDefault();
                            next();
                          }}
                          maxLength={80}
                          autoComplete="off"
                          placeholder={c.otherPh}
                          className={`${inputCls} !text-[16px]`}
                        />
                      </div>
                    )}
                    {nav(path === 'prescan' && !built.length ? c.skip : undefined, !canNext, 'button', path === 'prescan' && !built.length)}
                  </motion.div>
                )}

                {step === 'stakes' && (
                  <motion.div key="stakes" {...stepAnim} transition={{ duration: 0.2 }} className={pad}>
                    <h2 id={`${uid}-title`} ref={focusOnMount} tabIndex={-1} className={headingCls}>
                      {c.q2}
                    </h2>
                    <fieldset className="mt-6">
                      <legend className="font-host text-[13px] text-white/70">{c.stage}</legend>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {STAGE.map((o) => (
                          <Chip key={o.id} selected={stage === o.id} onClick={() => setStage(stage === o.id ? '' : o.id)}>
                            {o.label[lang]}
                          </Chip>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="mt-6">
                      <legend className="flex w-full items-baseline justify-between gap-3 font-host text-[13px] text-white/70">
                        <span>{c.data}</span>
                        <Mono className="text-white/30">{c.multi}</Mono>
                      </legend>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {DATA.map((o) => (
                          <Chip key={o.id} selected={data.includes(o.id)} onClick={() => toggle(data, setData, o.id, 'none')}>
                            {o.label[lang]}
                          </Chip>
                        ))}
                      </div>
                    </fieldset>
                    {nav(undefined, !canNext)}
                  </motion.div>
                )}

                {step === 'contact' && (
                  <motion.div key={`contact-${path}`} {...stepAnim} transition={{ duration: 0.2 }}>
                    <form onSubmit={onSubmit} noValidate className={pad}>
                      {path === 'call' && (
                        <div className="mb-6 border-l-2 border-bla-lime bg-white/[0.03] px-4 py-3">
                          <Mono className="text-white/40">{c.signalTitle}</Mono>
                          <p className="mt-1 font-host text-[14px] leading-snug text-white/85">{c.signal[level]}</p>
                        </div>
                      )}

                      <h2 id={`${uid}-title`} ref={focusOnMount} tabIndex={-1} className={headingCls}>
                        {c.contactTitle[path]}
                      </h2>
                      <p className="mt-2 font-host text-[15px] leading-relaxed text-white/55">{c.contactIntro[path]}</p>

                      <div className="mt-6 grid gap-4">
                        <div className={compact ? '' : 'grid gap-4 sm:grid-cols-2'}>
                          <div>
                            <Label htmlFor={`${uid}-name`} text={c.name} />
                            <input id={`${uid}-name`} name="name" autoComplete="name" required className={inputCls} />
                          </div>
                          {!compact && (
                            <div>
                              <Label htmlFor={`${uid}-role`} text={c.role} optional={c.optional} />
                              <input id={`${uid}-role`} name="role" autoComplete="organization-title" className={inputCls} />
                            </div>
                          )}
                        </div>
                        <div>
                          <Label htmlFor={`${uid}-email`} text={c.email} />
                          <input
                            id={`${uid}-email`}
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            aria-describedby={mismatch ? `${uid}-mismatch` : undefined}
                            className={inputCls}
                          />
                          {mismatch && (
                            <p id={`${uid}-mismatch`} className="mt-1.5 font-host text-[12.5px] leading-snug text-[#ffb86b]">
                              {c.domainMismatch(domain)}
                            </p>
                          )}
                        </div>
                        <div hidden={compact}>
                          <Label htmlFor={`${uid}-msg`} text={c.notes[path]} optional={c.optional} />
                          <textarea
                            id={`${uid}-msg`}
                            name="message"
                            rows={3}
                            maxLength={2000}
                            placeholder={c.notesPh[path]}
                            className={`${inputCls} resize-y leading-relaxed`}
                          />
                        </div>
                      </div>

                      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                        <label htmlFor={`${uid}-website`}>Website</label>
                        <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" />
                      </div>

                      {error === 'invalid' && errorLine(c.invalid)}
                      {status === 'error' &&
                        errorLine(
                          <>
                            {c.error}{' '}
                            <a href={`mailto:${MAIL}`} className="underline underline-offset-2">
                              {MAIL}
                            </a>
                            .
                          </>
                        )}

                      {nav(c.submit[path], false, 'submit')}
                      <p className="mt-3 font-host text-xs leading-relaxed text-white/40">{c.privacy[path]}</p>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const triggerCls =
    variant === 'primary'
      ? 'bg-bla-lime text-bla-dark hover:bg-bla-lime/90 hover:shadow-[0_15px_40px_-15px_rgba(206,255,0,0.6)]'
      : onLime
        ? 'border border-bla-dark text-bla-dark hover:bg-bla-dark hover:text-white'
        : 'border border-white/15 text-white hover:border-white/40 hover:bg-white/5';

  if (trigger === 'domain') {
    return (
      <>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!domain) return setError('domain');
            onOpen();
          }}
          className="w-full max-w-xl"
        >
          <label htmlFor={`${uid}-start`} className={`font-host text-[15px] font-medium ${onLime ? 'text-bla-dark' : 'text-white/70'}`}>
            {c.domain}
          </label>
          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
            <input
              id={`${uid}-start`}
              value={domainInput}
              onChange={(e) => {
                setDomainInput(e.target.value);
                if (error) setError('');
              }}
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={c.domainPh}
              aria-invalid={!open && error === 'domain'}
              aria-describedby={`${uid}-start-error`}
              className={`h-14 w-full min-w-0 shrink-0 rounded-[3px] border px-4 font-host text-[17px] outline-none transition-colors sm:w-auto sm:flex-1 sm:shrink ${
                onLime
                  ? 'border-transparent bg-white text-bla-dark placeholder:text-bla-dark/50 focus:border-bla-dark focus:ring-1 focus:ring-bla-dark'
                  : 'border-white/25 bg-white/[0.07] text-white placeholder:text-white/40 focus:border-bla-lime'
              }`}
            />
            <button
              ref={triggerRef}
              type="submit"
              aria-haspopup="dialog"
              className={`group inline-flex h-14 items-center justify-center gap-2.5 whitespace-nowrap rounded-[3px] px-6 font-host text-[16px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                onLime
                  ? 'bg-bla-dark text-white hover:bg-black focus-visible:outline-bla-dark'
                  : 'bg-bla-lime text-bla-dark hover:bg-bla-lime/90 focus-visible:outline-bla-lime'
              }`}
            >
              {label || c.trigger.prescan}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
          <p id={`${uid}-start-error`} role="alert" className={`mt-2 min-h-[1.25rem] font-host text-[14px] ${onLime ? 'font-medium text-[#a3160a]' : 'text-[#ff9d92]'}`}>
            {!open && error === 'domain' ? c.domainInvalid : ''}
          </p>
        </form>
        {mounted && createPortal(dialog, document.body)}
      </>
    );
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`group inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-[3px] font-medium tracking-tight transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bla-lime ${triggerCls} ${sizeClasses} ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        <span>{label || c.trigger[initialPath || 'any']}</span>
        <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </button>
      {mounted && createPortal(dialog, document.body)}
    </>
  );
}
