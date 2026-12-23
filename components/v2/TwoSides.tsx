'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { ChevronsLeftRight, Lock } from 'lucide-react';

/**
 * One app, two sides. Left of the handle: what you see. Right: what someone else can fetch.
 * Both layers keep their point on their own half, so it reads before anyone touches it.
 */

export type BackSide = 'tabel' | 'sleutel' | 'rapport';

const ROWS = [
  ['1041', 'Utrecht', 'Sanne de Boer', 'sanne@voorbeeld.nl'],
  ['1042', 'Breda', 'Mo Haddad', 'mo@voorbeeld.nl'],
  ['1043', 'Zwolle', 'Iris Vermeer', 'iris@voorbeeld.nl'],
  ['1044', 'Almere', 'Tom Bakker', 'tom@voorbeeld.nl'],
  ['1045', 'Delft', 'Lin Chen', 'lin@voorbeeld.nl'],
  ['1046', 'Goes', 'Ruben Smit', 'ruben@voorbeeld.nl'],
];

const half = 'absolute inset-y-0 right-0 w-1/2 pl-7 pr-3 sm:pl-10 sm:pr-6';

function Front() {
  return (
    <div className="absolute inset-0 bg-white text-bla-dark">
      <div className="absolute inset-y-0 left-0 flex w-1/2 flex-col justify-center pl-4 pr-7 sm:pl-8 sm:pr-10">
        <span aria-hidden className="mb-4 block h-7 w-7 rounded-full bg-[#2f5bff]" />
        <p className="font-host text-[19px] font-semibold leading-tight sm:text-[24px]">Welkom terug</p>
        <div className="mt-5 space-y-2.5 font-host text-[13px] sm:text-[14px]">
          <div className="truncate rounded-md border border-bla-dark/20 px-3 py-2.5 text-bla-dark/70">jij@jouwbedrijf.nl</div>
          <div className="rounded-md border border-bla-dark/20 px-3 py-2.5 tracking-[0.2em] text-bla-dark/70">••••••••</div>
          <div className="rounded-md bg-[#2f5bff] px-3 py-2.5 text-center font-medium text-white">Inloggen</div>
        </div>
      </div>
      <div aria-hidden className="absolute inset-y-0 right-0 w-1/2 overflow-hidden bg-[#dfe6ff]">
        <span className="absolute -bottom-16 left-[12%] h-56 w-56 rounded-full bg-[#2f5bff]" />
        <span className="absolute right-[8%] top-[16%] h-28 w-28 rounded-full bg-[#ffb199]" />
      </div>
    </div>
  );
}

function Tabel() {
  return (
    <>
      <div aria-hidden className="absolute inset-y-0 left-0 w-1/2 pl-4 pt-5 font-mono text-[13px] text-white/60 sm:pl-8 sm:pt-7">
        <p className="mb-3 text-white">klanten</p>
        {ROWS.map((r) => (
          <p key={r[0]} className="flex h-[46px] items-center gap-5 border-t border-white/10">
            <span>{r[0]}</span>
            <span className="truncate">{r[1]}</span>
          </p>
        ))}
      </div>
      <div className={`${half} pt-5 sm:pt-7`}>
        <p className="mb-3 truncate font-mono text-[13px] text-[#ff8d7f]">zonder login</p>
        {ROWS.map((r) => (
          <div key={r[0]} className="flex h-[46px] flex-col justify-center border-t border-white/10 leading-tight">
            <span className="truncate font-host text-[14px] font-medium text-white sm:text-[15px]">{r[2]}</span>
            <span className="truncate font-host text-[13px] text-white/65">{r[3]}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function Sleutel() {
  return (
    <>
      <div aria-hidden className="absolute inset-y-0 left-0 w-1/2 pl-4 pt-5 font-mono text-[13px] leading-[2.1] text-white/60 sm:pl-8 sm:pt-7">
        <p className="text-white">Bronnen</p>
        <p>index.html</p>
        <p>assets/</p>
        <p className="pl-4 text-white">app.js</p>
        <p className="pl-4">style.css</p>
        <p>favicon.ico</p>
      </div>
      <div className={`${half} pt-5 font-mono text-[13px] leading-[1.75] sm:pt-7 sm:text-[14px]`}>
        <p className="mb-3 text-[#ff8d7f]">leesbaar in app.js</p>
        <p className="text-white/60">{'// betalingen'}</p>
        <p className="text-white">const key =</p>
        <p className="mt-1 break-all rounded-[3px] bg-[#ff4d3d] px-2 py-1 font-medium text-bla-dark">&quot;sk_live_VOORBEELD_8f2c&quot;</p>
        <p className="mt-3 text-white/60">{'// database'}</p>
        <p className="text-white">const admin =</p>
        <p className="mt-1 break-all rounded-[3px] bg-[#ff4d3d] px-2 py-1 font-medium text-bla-dark">&quot;service_role_VOORBEELD&quot;</p>
      </div>
    </>
  );
}

const REPORT: [string, string, string][] = [
  ['Klantentabel', 'open voor iedereen', 'text-[#ff8d7f]'],
  ['Sleutel in browser', 'zichtbaar', 'text-[#ff8d7f]'],
  ['Webserver', 'verouderde versie', 'text-[#ffc46b]'],
  ['Certificaat', 'in orde', 'text-bla-lime'],
  ['Achter de inlog', 'pas bij een pentest', 'text-white/65'],
];

function Rapport() {
  return (
    <>
      <div aria-hidden className="absolute inset-y-0 left-0 w-1/2 pl-4 pt-5 sm:pl-8 sm:pt-7">
        <p className="font-host text-[19px] font-semibold text-white">Pre-scan</p>
        <p className="mt-2 font-host text-[14px] leading-snug text-white/65">jouwbedrijf.nl, van buitenaf bekeken</p>
      </div>
      <div className={`${half} pt-5 sm:pt-7`}>
        <p className="mb-3 font-mono text-[13px] text-white/65">uitkomst</p>
        {REPORT.map(([k, v, c]) => (
          <div key={k} className="flex h-[55px] flex-col justify-center border-t border-white/10 leading-tight">
            <span className="truncate font-host text-[14px] font-medium text-white sm:text-[15px]">{k}</span>
            <span className={`truncate font-host text-[13px] ${c}`}>{v}</span>
          </div>
        ))}
      </div>
    </>
  );
}

const BACK: Record<BackSide, { view: ReactNode; label: string }> = {
  tabel: { view: <Tabel />, label: 'Wat een ander kan ophalen' },
  sleutel: { view: <Sleutel />, label: 'Wat iedereen kan lezen' },
  rapport: { view: <Rapport />, label: 'Wat wij van buitenaf zien' },
};

const clamp = (n: number) => Math.min(96, Math.max(4, n));

export default function TwoSides({ back }: { back: BackSide }) {
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  // One small nudge, so it is clear the handle moves. The resting state is what the server renders.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const steps: [number, number][] = [
      [900, 62],
      [1500, 50],
    ];
    const timers = steps.map(([ms, to]) => window.setTimeout(() => !touched.current && setPos(to), ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  const move = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setPos(clamp(((e.clientX - r.left) / r.width) * 100));
  };
  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowLeft: pos - 5, ArrowDown: pos - 5, ArrowRight: pos + 5, ArrowUp: pos + 5, Home: 4, End: 96 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    touched.current = true;
    setPos(clamp(to));
  };
  const glide = dragging ? '' : 'transition-all duration-500 ease-out motion-reduce:transition-none';

  return (
    <figure className="w-full">
      <div className="grid grid-cols-2 pb-2.5 font-host text-[14px] font-medium leading-snug text-bla-dark sm:text-[15px]">
        <span className="pr-3">Wat jij ziet</span>
        <span className="pl-3 sm:pl-4">{BACK[back].label}</span>
      </div>
      <div className="overflow-hidden rounded-[10px] bg-bla-dark shadow-[0_40px_70px_-34px_rgba(21,31,40,0.75)]">
        <div className="flex h-11 items-center gap-3 border-b border-white/10 bg-[#222e39] px-4">
          <span aria-hidden className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2.5 w-2.5 rounded-full bg-white/25" />
            ))}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2 rounded-[5px] bg-black/25 px-3 py-1.5 font-host text-[13px] text-white/80">
            <Lock aria-hidden className="h-3 w-3 shrink-0" />
            jouwbedrijf.nl
          </span>
        </div>
        <div
          ref={box}
          className={`relative h-[350px] select-none overflow-hidden sm:h-[380px] ${dragging ? 'cursor-grabbing' : 'cursor-ew-resize'}`}
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => {
            touched.current = true;
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            move(e);
          }}
          onPointerMove={(e) => dragging && move(e)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        >
          <div className="absolute inset-0 bg-bla-dark">{BACK[back].view}</div>
          <div className={`absolute inset-0 ${glide}`} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <Front />
          </div>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Schuif tussen de voorkant en de achterkant van de app of website"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(pos)}
            aria-valuetext={`${Math.round(pos)}% voorkant`}
            onKeyDown={onKey}
            className={`group absolute inset-y-0 w-[3px] -translate-x-1/2 bg-bla-lime outline-none ${glide}`}
            style={{ left: `${pos}%` }}
          >
            <span className="absolute left-1/2 top-1/2 grid h-11 w-11 max-w-none -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-bla-lime text-bla-dark shadow-[0_4px_14px_rgba(0,0,0,0.35)] group-focus-visible:ring-4 group-focus-visible:ring-bla-dark">
              <ChevronsLeftRight aria-hidden className="h-5 w-5" />
            </span>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 font-host text-[14px] text-bla-dark/75">Voorbeeld met verzonnen gegevens. Schuif om te vergelijken.</figcaption>
    </figure>
  );
}
