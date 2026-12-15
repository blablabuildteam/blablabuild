'use client';

/**
 * Lead trigger for the Vibe Check: a button that opens a short, stepped form.
 * Step 1-2 are one-tap questions (what was it built with, what's at stake),
 * step 3 asks for contact details. Low commitment first, details last.
 * Submissions go to /api/vibe-check (Neon insights + mail to the team).
 */

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Loader2, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { getSiteVisitorId } from '@/components/SiteInsightsTracker';
import { CornerMarks, Mono } from './Instrument';

type Lang = 'nl' | 'en';
type Status = 'idle' | 'sending' | 'done' | 'error';

const CALENDLY_URL = 'https://calendly.com/team-blablabuild/30min';
const MAIL = 'team@blablabuild.com';

const COPY = {
  nl: {
    trigger: 'Check je app',
    kicker: 'Vibe Check',
    step: (n: number, total: number) => `Stap ${n} van ${total}`,
    q1: 'Waarmee is jullie app gebouwd?',
    q1Sub: 'Kies wat van toepassing is. Weet je het niet zeker? Dat is ook een antwoord.',
    q2: 'Wat staat er op het spel?',
    stage: 'Waar staat de app nu?',
    data: 'Welke gegevens gaan erdoorheen?',
    multi: 'meerdere mogelijk',
    next: 'Volgende',
    back: 'Terug',
    title: 'Waar mogen we je bereiken?',
    intro: 'We sturen je binnen één werkdag een korte reactie: of een Vibe Check zinvol is, en wat hij kost. Geen verplichtingen.',
    name: 'Naam',
    email: 'Zakelijk e-mailadres',
    notes: 'Nog iets dat we moeten weten?',
    optional: 'optioneel',
    notesPh: 'Bijv. de URL van de app, of: we willen weten hoe veilig we nu bouwen.',
    submit: 'Verstuur',
    sending: 'Versturen…',
    privacy: 'We gebruiken je gegevens alleen om contact op te nemen over deze aanvraag.',
    signalTitle: 'Eerste indruk',
    signal: {
      high: 'Live, met gevoelige gegevens. Hier zit het meeste risico, en de meeste winst.',
      mid: 'Er gaan echte gegevens doorheen. Een check voorkomt verrassingen.',
      low: 'Nog vroeg. Het goede moment om het meteen goed in te richten.',
    },
    doneTitle: 'Ontvangen.',
    doneBody: 'Dank je. Je hoort binnen één werkdag van ons.',
    doneCall: 'Liever meteen een moment prikken?',
    doneCallCta: 'Plan direct een call',
    close: 'Sluiten',
    error: 'Versturen lukte niet. Probeer het opnieuw of mail ons op',
    invalid: 'Vul je naam en een geldig e-mailadres in.',
  },
  en: {
    trigger: 'Check your app',
    kicker: 'Vibe Check',
    step: (n: number, total: number) => `Step ${n} of ${total}`,
    q1: 'What did you build it with?',
    q1Sub: 'Pick whatever applies. Not sure? That’s an answer too.',
    q2: 'What’s at stake?',
    stage: 'Where is the app right now?',
    data: 'What data goes through it?',
    multi: 'pick any',
    next: 'Next',
    back: 'Back',
    title: 'Where can we reach you?',
    intro: 'Within one working day you get a short reply: whether a Vibe Check makes sense, and what it costs. No strings attached.',
    name: 'Name',
    email: 'Work email',
    notes: 'Anything else we should know?',
    optional: 'optional',
    notesPh: 'E.g. the app’s URL, or: we want to know how safely we’re building.',
    submit: 'Send',
    sending: 'Sending…',
    privacy: 'We only use your details to get back to you about this request.',
    signalTitle: 'First impression',
    signal: {
      high: 'Live, with sensitive data. That’s where most of the risk is, and most of the gain.',
      mid: 'Real data flows through it. A check prevents surprises.',
      low: 'Still early. The right moment to set it up properly from the start.',
    },
    doneTitle: 'Received.',
    doneBody: 'Thanks. You’ll hear from us within one working day.',
    doneCall: 'Rather pick a time right away?',
    doneCallCta: 'Book a call now',
    close: 'Close',
    error: 'Sending failed. Please try again or email us at',
    invalid: 'Please fill in your name and a valid email address.',
  },
} as const;

type Opt = { id: string; label: { nl: string; en: string } };

const BUILT: Opt[] = [
  { id: 'lovable', label: { nl: 'Lovable', en: 'Lovable' } },
  { id: 'bolt', label: { nl: 'Bolt', en: 'Bolt' } },
  { id: 'cursor', label: { nl: 'Cursor', en: 'Cursor' } },
  { id: 'claude-code', label: { nl: 'Claude Code', en: 'Claude Code' } },
  { id: 'codex', label: { nl: 'Codex / ChatGPT', en: 'Codex / ChatGPT' } },
  { id: 'replit', label: { nl: 'Replit', en: 'Replit' } },
  { id: 'v0', label: { nl: 'v0', en: 'v0' } },
  { id: 'other', label: { nl: 'Iets anders', en: 'Something else' } },
  { id: 'unknown', label: { nl: 'Weet ik niet', en: 'Not sure' } },
];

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

const STEPS = 3;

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

function Label({
  htmlFor,
  text,
  optional,
}: {
  htmlFor: string;
  text: string;
  optional?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-3 font-host text-[13px] text-white/70">
      <span>{text}</span>
      {optional && <Mono className="text-white/30">{optional}</Mono>}
    </label>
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
      <span
        aria-hidden
        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border ${
          selected ? 'border-bla-lime bg-bla-lime text-bla-dark' : 'border-white/25'
        }`}
      >
        {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
      </span>
      {children}
    </button>
  );
}

export default function VibeCheckRequest({
  lang,
  source,
  size = 'md',
  fullWidth = false,
  defaultOpen = false,
}: {
  lang: Lang;
  source: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  /** Open the dialog on mount. Used by the preview route to iterate on the form. */
  defaultOpen?: boolean;
}) {
  const c = COPY[lang];
  const reduce = useReducedMotion();
  const uid = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [invalid, setInvalid] = useState(false);
  const [step, setStep] = useState(1);
  const [built, setBuilt] = useState<string[]>([]);
  const [stage, setStage] = useState('');
  const [data, setData] = useState<string[]>([]);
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
      ).filter((el) => el.tabIndex !== -1);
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

  const onOpen = () => {
    if (status === 'done') {
      setStep(1);
      setBuilt([]);
      setStage('');
      setData([]);
    }
    setStatus('idle');
    setInvalid(false);
    setOpen(true);
    track('vibe_check_form_opened', { source });
  };

  const toggle = (list: string[], set: (v: string[]) => void, id: string, exclusive?: string) => {
    if (list.includes(id)) return set(list.filter((x) => x !== id));
    if (id === exclusive) return set([id]);
    set([...list.filter((x) => x !== exclusive), id]);
  };

  const goTo = (n: number) => {
    setStep(n);
    track('vibe_check_form_step', { source, step: n });
  };

  const canNext = step === 1 ? built.length > 0 : step === 2 ? !!stage && data.length > 0 : true;
  const level = riskLevel(stage, data);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (!form.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email?.trim() || '')) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setStatus('sending');
    try {
      const res = await fetch('/api/vibe-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          built,
          stage,
          data,
          risk: level,
          lang,
          source,
          visitorId: getSiteVisitorId(),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('done');
      track('vibe_check_form_submitted', { source, has_message: !!form.message?.trim(), stage, risk: level });
    } catch {
      setStatus('error');
      track('vibe_check_form_failed', { source });
    }
  };

  const sizeClasses = size === 'sm' ? 'h-10 px-4 text-sm' : 'h-12 px-5 text-sm md:h-[52px] md:px-6 md:text-[15px]';
  const primaryBtn =
    'group inline-flex h-12 flex-1 items-center justify-center gap-2.5 rounded-[3px] bg-bla-lime font-host text-[15px] font-medium text-bla-dark transition-all hover:bg-bla-lime/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bla-lime disabled:cursor-not-allowed disabled:opacity-40';
  const backBtn =
    'inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-white/12 px-4 font-host text-sm text-white/70 transition-colors hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-bla-lime';
  const headingCls =
    'font-host text-[1.5rem] font-light leading-tight tracking-[-0.02em] outline-none md:text-[1.75rem]';

  const stepAnim = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, x: 16 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -16 } };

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
            className="relative max-h-[92vh] w-full overflow-y-auto overflow-x-hidden rounded-t-[6px] border border-white/12 bg-[#0d1015] text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] md:max-w-[540px] md:rounded-[4px]"
          >
            <CornerMarks size={10} />
            <div className="sticky top-0 z-10 border-b border-white/10 bg-[#0d1015]">
              <div className="flex items-center justify-between px-5 py-3.5 md:px-7">
                <span className="flex items-center gap-2.5">
                  <span aria-hidden className="h-[6px] w-[6px] bg-bla-lime" />
                  <Mono className="text-white/55">
                    {c.kicker}
                    {status !== 'done' && <span className="text-white/35"> · {c.step(step, STEPS)}</span>}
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
                  animate={{ width: `${((status === 'done' ? STEPS : step) / STEPS) * 100}%` }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>

            {status === 'done' ? (
              <div className="px-5 py-10 md:px-7 md:py-12">
                <span className="inline-flex h-11 w-11 items-center justify-center bg-bla-lime text-bla-dark">
                  <Check aria-hidden className="h-5 w-5" />
                </span>
                <h2 id={`${uid}-title`} className="mt-6 font-host text-[1.75rem] font-light leading-tight tracking-[-0.02em]">
                  {c.doneTitle}
                </h2>
                <p className="mt-3 font-host text-base leading-relaxed text-white/65" role="status">
                  {c.doneBody}
                </p>
                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="font-host text-sm text-white/55">{c.doneCall}</p>
                  <a
                    autoFocus
                    href={CALENDLY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track('vibe_check_form_calendly', { source })}
                    className="mt-3 inline-flex h-11 items-center gap-2 rounded-[3px] border border-white/15 px-4 font-host text-sm text-white transition-colors hover:border-white/40 hover:bg-white/5"
                  >
                    {c.doneCallCta}
                    <ArrowUpRight aria-hidden className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                {step === 1 && (
                  <motion.div key="s1" {...stepAnim} transition={{ duration: 0.2 }} className="px-5 pb-6 pt-6 md:px-7 md:pb-8">
                    <h2 id={`${uid}-title`} ref={focusOnMount} tabIndex={-1} className={headingCls}>
                      {c.q1}
                    </h2>
                    <p className="mt-2 font-host text-[15px] leading-relaxed text-white/55">{c.q1Sub}</p>
                    <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={c.q1}>
                      {BUILT.map((o) => (
                        <Chip key={o.id} selected={built.includes(o.id)} onClick={() => toggle(built, setBuilt, o.id, 'unknown')}>
                          {o.label[lang]}
                        </Chip>
                      ))}
                    </div>
                    <div className="mt-8 flex gap-3">
                      <button type="button" disabled={!canNext} onClick={() => goTo(2)} className={primaryBtn}>
                        {c.next}
                        <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div key="s2" {...stepAnim} transition={{ duration: 0.2 }} className="px-5 pb-6 pt-6 md:px-7 md:pb-8">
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
                    <div className="mt-8 flex gap-3">
                      <button type="button" onClick={() => goTo(1)} className={backBtn} aria-label={c.back}>
                        <ArrowLeft aria-hidden className="h-4 w-4" />
                      </button>
                      <button type="button" disabled={!canNext} onClick={() => goTo(3)} className={primaryBtn}>
                        {c.next}
                        <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div key="s3" {...stepAnim} transition={{ duration: 0.2 }}>
                    <form onSubmit={onSubmit} noValidate className="px-5 pb-6 pt-6 md:px-7 md:pb-8">
                      <div className="mb-6 flex gap-3 border-l-2 border-bla-lime bg-white/[0.03] px-4 py-3">
                        <div>
                          <Mono className="text-white/40">{c.signalTitle}</Mono>
                          <p className="mt-1 font-host text-[14px] leading-snug text-white/85">{c.signal[level]}</p>
                        </div>
                      </div>

                      <h2 id={`${uid}-title`} ref={focusOnMount} tabIndex={-1} className={headingCls}>
                        {c.title}
                      </h2>
                      <p className="mt-2 font-host text-[15px] leading-relaxed text-white/55">{c.intro}</p>

                      <div className="mt-6 grid gap-4">
                        <div>
                          <Label htmlFor={`${uid}-name`} text={c.name} />
                          <input id={`${uid}-name`} name="name" autoComplete="name" required className={inputCls} />
                        </div>
                        <div>
                          <Label htmlFor={`${uid}-email`} text={c.email} />
                          <input id={`${uid}-email`} name="email" type="email" autoComplete="email" required className={inputCls} />
                        </div>
                        <div>
                          <Label htmlFor={`${uid}-msg`} text={c.notes} optional={c.optional} />
                          <textarea
                            id={`${uid}-msg`}
                            name="message"
                            rows={3}
                            maxLength={2000}
                            placeholder={c.notesPh}
                            className={`${inputCls} resize-y leading-relaxed`}
                          />
                        </div>
                      </div>

                      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                        <label htmlFor={`${uid}-website`}>Website</label>
                        <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" />
                      </div>

                      {(invalid || status === 'error') && (
                        <p role="alert" className="mt-5 border-l-2 border-[#ff6b5b] pl-3 font-host text-sm text-white/80">
                          {invalid ? (
                            c.invalid
                          ) : (
                            <>
                              {c.error}{' '}
                              <a href={`mailto:${MAIL}`} className="underline underline-offset-2">
                                {MAIL}
                              </a>
                              .
                            </>
                          )}
                        </p>
                      )}

                      <div className="mt-6 flex gap-3">
                        <button type="button" onClick={() => goTo(2)} className={backBtn} aria-label={c.back}>
                          <ArrowLeft aria-hidden className="h-4 w-4" />
                        </button>
                        <button type="submit" disabled={status === 'sending'} className={primaryBtn}>
                          {status === 'sending' ? (
                            <>
                              <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                              {c.sending}
                            </>
                          ) : (
                            <>
                              {c.submit}
                              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-3 font-host text-xs leading-relaxed text-white/40">{c.privacy}</p>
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

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`group inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-[3px] bg-bla-lime font-medium tracking-tight text-bla-dark transition-all duration-200 hover:bg-bla-lime/90 hover:shadow-[0_15px_40px_-15px_rgba(206,255,0,0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bla-lime ${sizeClasses} ${
          fullWidth ? 'w-full' : ''
        }`}
      >
        <span>{c.trigger}</span>
        <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </button>
      {mounted && createPortal(dialog, document.body)}
    </>
  );
}
