'use client';

/**
 * Lead trigger for the Vibe Check: a button that opens a short request form.
 * Name, work email, optional note. Submissions go to /api/vibe-check
 * (Neon insights + mail to the team).
 */

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, Loader2, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { getSiteVisitorId } from '@/components/SiteInsightsTracker';
import { CornerMarks, Mono } from './Instrument';

type Lang = 'nl' | 'en';
type Status = 'idle' | 'sending' | 'done' | 'error';

const CALENDLY_URL = 'https://calendly.com/team-blablabuild/30min';
const MAIL = 'team@blablabuild.com';

const COPY = {
  nl: {
    trigger: 'Plan een Vibe Check',
    kicker: 'Aanvraag · Vibe Check',
    title: 'Plan een Vibe Check',
    intro: 'We nemen contact op voor een kort intakegesprek. Daarna krijg je een vaste prijs.',
    name: 'Naam',
    email: 'Zakelijk e-mailadres',
    notes: 'Kort iets over jullie aanvraag',
    optional: 'optioneel',
    notesPh: 'Bijv. één app die live staat, of: we willen weten hoe veilig we nu bouwen.',
    submit: 'Verstuur aanvraag',
    sending: 'Versturen…',
    privacy: 'We gebruiken je gegevens alleen om contact op te nemen over deze aanvraag.',
    doneTitle: 'Aanvraag ontvangen.',
    doneBody: 'Dank je. We nemen snel contact met je op voor de intake.',
    doneCall: 'Liever meteen een moment prikken?',
    doneCallCta: 'Plan direct een call',
    close: 'Sluiten',
    error: 'Versturen lukte niet. Probeer het opnieuw of mail ons op',
    invalid: 'Vul je naam en een geldig e-mailadres in.',
  },
  en: {
    trigger: 'Book a Vibe Check',
    kicker: 'Request · Vibe Check',
    title: 'Book a Vibe Check',
    intro: 'We’ll get in touch for a short intake call. After that you get a fixed price.',
    name: 'Name',
    email: 'Work email',
    notes: 'Anything about your request?',
    optional: 'optional',
    notesPh: 'E.g. one app that’s live, or: we want to know how safely we’re building.',
    submit: 'Send request',
    sending: 'Sending…',
    privacy: 'We only use your details to get back to you about this request.',
    doneTitle: 'Request received.',
    doneBody: 'Thanks. We’ll be in touch soon to plan the intake.',
    doneCall: 'Rather pick a time right away?',
    doneCallCta: 'Book a call now',
    close: 'Close',
    error: 'Sending failed. Please try again or email us at',
    invalid: 'Please fill in your name and a valid email address.',
  },
} as const;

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

export default function VibeCheckRequest({
  lang,
  source,
  size = 'md',
  fullWidth = false,
}: {
  lang: Lang;
  source: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
}) {
  const c = COPY[lang];
  const reduce = useReducedMotion();
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [invalid, setInvalid] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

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
    setStatus('idle');
    setInvalid(false);
    setOpen(true);
    track('vibe_check_form_opened', { source });
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (!data.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email?.trim() || '')) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setStatus('sending');
    try {
      const res = await fetch('/api/vibe-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, lang, source, visitorId: getSiteVisitorId() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('done');
      track('vibe_check_form_submitted', { source, has_message: !!data.message?.trim() });
    } catch {
      setStatus('error');
      track('vibe_check_form_failed', { source });
    }
  };

  const sizeClasses = size === 'sm' ? 'h-10 px-4 text-sm' : 'h-12 px-5 text-sm md:h-[52px] md:px-6 md:text-[15px]';

  const dialog = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="vc-request"
          className="fixed inset-0 z-[90] flex items-end justify-center md:items-center md:p-6"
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
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-[6px] border border-white/12 bg-[#0d1015] text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] md:max-w-[520px] md:rounded-[4px]"
          >
            <CornerMarks size={10} />
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0d1015] px-5 py-3.5 md:px-7">
              <span className="flex items-center gap-2.5">
                <span aria-hidden className="h-[6px] w-[6px] bg-bla-lime" />
                <Mono className="text-white/55">{c.kicker}</Mono>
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
              <form onSubmit={onSubmit} noValidate className="px-5 pb-6 pt-6 md:px-7 md:pb-8">
                <h2 id={`${uid}-title`} className="font-host text-[1.6rem] font-light leading-tight tracking-[-0.02em] md:text-[1.85rem]">
                  {c.title}
                </h2>
                <p className="mt-2 font-host text-[15px] leading-relaxed text-white/55">{c.intro}</p>

                <div className="mt-6 grid gap-4">
                  <div>
                    <Label htmlFor={`${uid}-name`} text={c.name} />
                    <input id={`${uid}-name`} name="name" autoComplete="name" autoFocus required className={inputCls} />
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
                      rows={4}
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

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="group mt-6 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-[3px] bg-bla-lime font-host text-[15px] font-medium text-bla-dark transition-all hover:bg-bla-lime/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bla-lime disabled:opacity-70"
                >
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
                <p className="mt-3 font-host text-xs leading-relaxed text-white/40">{c.privacy}</p>
              </form>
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
