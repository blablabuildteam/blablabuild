'use client';

/**
 * QuoteKeys — the Blablabuild quote mark, built from isometric keys.
 *
 * Adapted from the "Surprise Keys" motion (a Rive file replayed by a small
 * canvas runtime): every key is a copy of one 200 x 200 "button" artboard with
 * a three-state machine (idle, hover, click). Instead of the original lowercase
 * "a", the keys are laid out on the same skewed lattice wherever the lattice
 * falls inside the logo's quote glyphs (the same paths as LogoIcon / app/icon.svg).
 *
 * Keys rest in graphite and turn lime while raised or pressed, so press waves
 * and the cursor light the mark up in brand colour without drowning the copy.
 */

import { useEffect, useRef, useState } from 'react';

type M = [number, number, number, number, number, number];
type P = [number, number];
type StateName = 'idle' | 'hower' | 'click';

// ---- Logo -----------------------------------------------------------------
// The two quote glyphs from the logo, in its 24 x 24 box.
const LOGO_PATHS = [
  'M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z',
  'M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z',
];
const LOGO_STROKE = 1.5;
/** Logo units per key. Smaller means more, finer keys. */
const UNIT = 0.78;

// ---- Lattice (from the original file) ---------------------------------------
const KEY_SCALE = 0.2597052;
const STEP = 25.97; // one key, in artboard px
const SKEW = 2.07; // each column sits this much higher than the one to its left
const FACE_CENTER: P = [16, 16]; // centre of a raised face, relative to the key origin

// ---- 2D affine helpers (Rive Mat2D layout: [xx, xy, yx, yy, tx, ty]) -------
const mul = (a: M, b: M): M => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];
const inv = (m: M): M => {
  const d = m[0] * m[3] - m[1] * m[2];
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
};
const trs = (x: number, y: number, r = 0): M => {
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, -s, c, x, y];
};
const app = (m: M, x: number, y: number): P => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

// ---- "buttozn" artboard (200 x 200) -----------------------------------------
const SQUARE: P[] = [
  [-50, -50],
  [50.20272, -58.30956],
  [50.20272, 41.69044],
  [-50, 50],
];
const HITBOX_POLY = SQUARE.map((p) => app(trs(142.4454, 39.92999), p[0], p[1]));
const FACE_BONE_LOCAL = trs(-0.6423073, 0.09078217, -2.356194);
const FACE_SHAPE_LOCAL = trs(-0.1013718, 4.154781);
const EXT_BONE_WORLD = mul(trs(108.1298, 107.7894), trs(69.71762, 62.08807, 0.7853982));
const EXT_VERTS: [number, number, number][] = [
  [-16.43511, -110.1797, 1],
  [50.20272, -58.30956, 2],
  [50.20272, 41.69044, 2],
  [-50, 50, 2],
  [-116.6378, -1.870155, 1],
];
const SKIN_WORLD: M = [1, 0, 0, 1, 127.9418, 117.4376];
const FACE_INV_BIND = inv([-0.7071068, -0.7071068, 0.7071068, -0.7071068, 60.76307, 61.50341]);
const EXT_BONE_T = mul(EXT_BONE_WORLD, inv([0.7071068, 0.7071068, -0.7071068, 0.7071068, 177.8474, 158.5421]));
const EXT_SKINNED: [P, number][] = EXT_VERTS.map((v) => [app(SKIN_WORLD, v[0], v[1]), v[2]]);
const EXT_STATIC = EXT_SKINNED.map(([p, b]) => (b === 2 ? app(EXT_BONE_T, p[0], p[1]) : null));

// ---- Palette ---------------------------------------------------------------
type RGB = [number, number, number];
const REST = { face: [44, 49, 59] as RGB, stroke: [26, 29, 36] as RGB, ext: [20, 23, 29] as RGB };
const LIT = { face: [206, 255, 0] as RGB, stroke: [150, 190, 0] as RGB, ext: [58, 74, 0] as RGB };
const mix = (a: RGB, b: RGB, t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

// ---- Cubic eases (artboard interpolators) -----------------------------------
function cubicEase(x1: number, y1: number, x2: number, y2: number) {
  const A = (a1: number, a2: number) => 1 - 3 * a2 + 3 * a1;
  const B = (a1: number, a2: number) => 3 * a2 - 6 * a1;
  const C = (a1: number) => 3 * a1;
  const calc = (t: number, a1: number, a2: number) => ((A(a1, a2) * t + B(a1, a2)) * t + C(a1)) * t;
  const slope = (t: number, a1: number, a2: number) => 3 * A(a1, a2) * t * t + 2 * B(a1, a2) * t + C(a1);
  const tForX = (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-7) break;
      t -= (calc(t, x1, x2) - x) / s;
    }
    if (t >= 0 && t <= 1 && Math.abs(calc(t, x1, x2) - x) < 1e-6) return t;
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 40; i++) {
      const cx = calc(t, x1, x2);
      if (Math.abs(cx - x) < 1e-7) break;
      if (cx < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return t;
  };
  return (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : calc(tForX(x), y1, y2));
}
const I47 = cubicEase(0.3357143, 0.007103825, 0.35, 0.973224); // idle breath
const I48 = cubicEase(0, 0.7939891, 0.2285714, 0.9688525); // idle -> hover
const I49 = cubicEase(0.7892857, -0.01038251, 0.2, 0.9863388); // hover -> idle
const I50 = cubicEase(0, 0.8092896, 0.2285714, 1.014754); // hover -> click
const I51 = cubicEase(0.7285714, 0.00273224, 0.2964286, 1.008197); // click -> hover
const I52 = cubicEase(0.7285714, 0.007103825, 0.275, 1.003825); // click -> idle

// ---- Animations (keying the face node) ------------------------------------
const FPS = 60;
const IDLE_END = 41 / FPS;
const IDLE_PERIOD = 2 * IDLE_END;
const IDLE_K0: P = [61.40538, 61.41263];
const IDLE_K1: P = [128.0432, 124.6181];
const IDLE_KT = 40 / FPS;
const POSE: Record<'hower' | 'click', P> = { hower: [49.28872, 48.6152], click: [128.0432, 124.8925] };

type Transition = { to: StateName; ok: (k: Key) => boolean; dur: number; ease: (x: number) => number };
const TRANSITIONS: Record<StateName, Transition[]> = {
  idle: [{ to: 'hower', ok: (s) => s.hower, dur: 0.07, ease: I48 }],
  hower: [
    { to: 'idle', ok: (s) => !s.hower, dur: 0.3, ease: I49 },
    { to: 'click', ok: (s) => s.click, dur: 0.05, ease: I50 },
  ],
  click: [
    { to: 'hower', ok: (s) => !s.click && s.hower, dur: 0.25, ease: I51 },
    { to: 'idle', ok: (s) => !s.click && !s.hower, dur: 0.25, ease: I52 },
  ],
};

type Scene = { clock: number; spread: number; amt: number; breathe: boolean };

class Key {
  world: M;
  inv: M;
  click = false;
  hower = false;
  over = false;
  state: StateName = 'idle';
  from: StateName | null = null;
  trans: Transition | null = null;
  mix = 1;
  mixFrom = 1;
  reset: P = [0, 0];
  face: P = [61.4054, 72.74791];
  off = 0;
  glow = 0;

  constructor(x: number, y: number, private scene: Scene) {
    this.world = [KEY_SCALE, 0, 0, KEY_SCALE, x, y];
    this.inv = inv(this.world);
    this.apply();
  }

  sample(state: StateName): P {
    if (state !== 'idle') return POSE[state];
    const S = this.scene;
    const p = (((S.clock - S.spread * this.off * IDLE_PERIOD) % IDLE_PERIOD) + IDLE_PERIOD) % IDLE_PERIOD;
    const t = p <= IDLE_END ? p : IDLE_PERIOD - p;
    const q = t <= 0 ? 0 : t >= IDLE_KT ? 1 : I47(t / IDLE_KT);
    const f = q * S.amt;
    return [IDLE_K0[0] + (IDLE_K1[0] - IDLE_K0[0]) * f, IDLE_K0[1] + (IDLE_K1[1] - IDLE_K0[1]) * f];
  }

  tryChange() {
    for (const tr of TRANSITIONS[this.state]) {
      if (!tr.ok(this)) continue;
      const interrupted = this.trans && this.mix < 1;
      this.reset = [this.face[0], this.face[1]];
      this.from = this.state;
      this.mixFrom = interrupted ? 0 : this.mix;
      this.state = tr.to;
      this.trans = tr;
      this.mix = 0;
      return true;
    }
    return false;
  }

  settle() {
    for (let i = 0; i < 100 && this.tryChange(); i++) {}
  }

  advance(dt: number) {
    if (this.trans && this.mix < 1) this.mix = Math.min(1, this.mix + dt / this.trans.dur);
    this.settle();
    this.apply();
    const target = this.state === 'idle' ? 0 : 1;
    this.glow += (target - this.glow) * Math.min(1, dt * (target ? 18 : 3.2));
  }

  apply() {
    if (this.trans && this.mix < 1) {
      let v: P = [this.reset[0], this.reset[1]];
      if (this.mixFrom > 0 && this.from) {
        const f = this.trans.ease(this.mixFrom);
        const p = this.sample(this.from);
        v = [v[0] + (p[0] - v[0]) * f, v[1] + (p[1] - v[1]) * f];
      }
      const m = this.trans.ease(this.mix);
      const p = this.sample(this.state);
      this.face = [v[0] + (p[0] - v[0]) * m, v[1] + (p[1] - v[1]) * m];
    } else {
      this.face = this.sample(this.state);
    }
  }

  hit(px: number, py: number) {
    const [x, y] = app(this.inv, px, py);
    const P = HITBOX_POLY;
    let w = 0;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i];
      const [xj, yj] = P[j];
      if (yj <= y) {
        if (yi > y && (xi - xj) * (y - yj) - (x - xj) * (yi - yj) > 0) w++;
      } else if (yi <= y && (xi - xj) * (y - yj) - (x - xj) * (yi - yj) < 0) w--;
    }
    return w !== 0;
  }

  pointer(type: 'move' | 'down' | 'up', p: P | null) {
    const over = p !== null && this.hit(p[0], p[1]);
    if (over !== this.over) {
      this.over = over;
      this.hower = over;
    }
    if (type === 'down' && over) this.click = true;
    if (type === 'up') this.click = false;
    this.settle();
  }

  draw(ctx: CanvasRenderingContext2D) {
    const faceNode = trs(this.face[0], this.face[1]);
    const faceBone = mul(mul(faceNode, FACE_BONE_LOCAL), FACE_INV_BIND);
    const g = this.glow;
    ctx.save();
    ctx.transform(...this.world);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // extrusion
    ctx.beginPath();
    EXT_SKINNED.forEach(([p, b], i) => {
      const q = b === 2 ? EXT_STATIC[i]! : app(faceBone, p[0], p[1]);
      if (i) ctx.lineTo(q[0], q[1]);
      else ctx.moveTo(q[0], q[1]);
    });
    ctx.closePath();
    const ext = mix(REST.ext, LIT.ext, g);
    ctx.fillStyle = ext;
    ctx.fill();
    ctx.strokeStyle = ext;
    ctx.stroke();
    // face
    const fm = mul(faceNode, FACE_SHAPE_LOCAL);
    ctx.beginPath();
    SQUARE.forEach((p, i) => {
      const q = app(fm, p[0], p[1]);
      if (i) ctx.lineTo(q[0], q[1]);
      else ctx.moveTo(q[0], q[1]);
    });
    ctx.closePath();
    ctx.fillStyle = mix(REST.face, LIT.face, g);
    ctx.fill();
    ctx.strokeStyle = mix(REST.stroke, LIT.stroke, g);
    ctx.stroke();
    ctx.restore();
  }
}

/** Lay keys on the lattice wherever a raised face lands inside the logo. */
function buildKeys(scene: Scene) {
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) return { keys: [] as Key[], bounds: [0, 0, 1, 1] as const };
  const shape = new Path2D();
  LOGO_PATHS.forEach((d) => shape.addPath(new Path2D(d)));
  probe.lineWidth = LOGO_STROKE;
  probe.lineJoin = 'round';

  const toPx = STEP / UNIT;
  const cols = Math.ceil(26 / UNIT);
  const rows = Math.ceil(26 / UNIT) + 4;
  const keys: Key[] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = -2; j < rows; j++) {
      const x = i * STEP;
      const y = j * STEP - i * SKEW;
      const lx = (x + FACE_CENTER[0]) / toPx;
      const ly = (y + FACE_CENTER[1]) / toPx;
      if (probe.isPointInPath(shape, lx, ly) || probe.isPointInStroke(shape, lx, ly)) {
        keys.push(new Key(x, y, scene));
      }
    }
  }
  // Rive paints the first drawable on top; here keys further down-right sit in front.
  keys.sort((a, b) => a.world[4] + a.world[5] - (b.world[4] + b.world[5]));

  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const k of keys) {
    x0 = Math.min(x0, k.world[4]);
    y0 = Math.min(y0, k.world[5]);
    x1 = Math.max(x1, k.world[4] + 200 * KEY_SCALE);
    y1 = Math.max(y1, k.world[5] + 200 * KEY_SCALE);
  }
  const d = keys.map((k) => k.world[4] + k.world[5]);
  const lo = Math.min(...d);
  const hi = Math.max(...d);
  keys.forEach((k, i) => {
    k.off = (d[i] - lo) / Math.max(1, hi - lo);
  });
  return { keys, bounds: [x0, y0, x1, y1] as const };
}

export default function QuoteKeys({
  className = '',
  avoidSelector,
}: {
  className?: string;
  /** Headline whose child lines the mark is placed beside, never under. */
  avoidSelector?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene: Scene = { clock: 0, spread: 0.45, amt: reduce ? 0 : 1, breathe: !reduce };
    const { keys, bounds } = buildKeys(scene);
    const [bx0, by0, bx1, by1] = bounds;
    const bw = bx1 - bx0;
    const bh = by1 - by0;

    // ---- Layout: the mark always starts right of the headline, so lit keys never
    // sit under the lime "Build more." line. On desktop it fills the right column
    // (under the glass route panel) and bleeds off the edge; on phones it tucks
    // into the corner beside the headline.
    let view: M = [1, 0, 0, 1, 0, 0];
    let viewInv: M = view;
    let cssW = 1;
    let cssH = 1;
    const headlineBox = () => {
      const lines = avoidSelector ? document.querySelectorAll(`${avoidSelector} > span`) : [];
      const c = canvas.getBoundingClientRect();
      let right = 0;
      let top = Infinity;
      let bottom = 0;
      lines.forEach((line) => {
        const range = document.createRange();
        range.selectNodeContents(line);
        const r = range.getBoundingClientRect();
        if (!r.width) return;
        right = Math.max(right, r.right - c.left);
        top = Math.min(top, r.top - c.top);
        bottom = Math.max(bottom, r.bottom - c.top);
      });
      return right ? { right, top, bottom } : null;
    };
    const layout = () => {
      const wide = cssW >= 1024;
      const text = headlineBox();
      let s: number;
      let left: number;
      let cy: number;
      if (wide) {
        left = Math.max(cssW * 0.5, (text?.right ?? cssW * 0.5) + 36);
        s = Math.min((cssH * 0.74) / bh, (cssW * 1.04 - left) / bw);
        cy = cssH * 0.53;
      } else {
        const top = text ? Math.max(56, text.top - 48) : cssH * 0.12;
        const bottom = text ? text.bottom : cssH * 0.3;
        left = (text?.right ?? cssW * 0.6) + 14;
        s = Math.min((bottom - top) / bh, (cssW - 10 - left) / bw);
        cy = (top + bottom) / 2;
      }
      view = [s, 0, 0, s, left - bx0 * s, cy - (by0 + bh / 2) * s];
      viewInv = inv(view);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = canvas.clientWidth;
      cssH = canvas.clientHeight;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      layout();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    // The headline's width settles once the web font has loaded.
    document.fonts?.ready.then(() => layout());

    // ---- Pointer: the canvas sits under the hero copy, so listen on the window
    const fine = window.matchMedia('(pointer: fine)').matches;
    const toBoard = (e: PointerEvent): P | null => {
      const r = canvas.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return null;
      return app(viewInv, e.clientX - r.left, e.clientY - r.top);
    };
    const dispatch = (type: 'move' | 'down' | 'up', p: P | null) => {
      for (const k of keys) k.pointer(type, p);
    };
    const onMove = (e: PointerEvent) => e.pointerType !== 'touch' && dispatch('move', toBoard(e));
    const onDown = (e: PointerEvent) => e.pointerType !== 'touch' && dispatch('down', toBoard(e));
    const onUp = (e: PointerEvent) => e.pointerType !== 'touch' && dispatch('up', toBoard(e));
    const onLeave = () => dispatch('move', null);
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }

    // ---- Press waves: each key is pressed and released in turn
    const queue: { at: number; k: Key; down: boolean }[] = [];
    const wave = (dir: number) => {
      for (const k of keys) {
        const u = (k.world[4] - bx0) / bw;
        const at = scene.clock + 1.1 * (dir > 0 ? u : 1 - u);
        queue.push({ at, k, down: true }, { at: at + 0.18, k, down: false });
      }
      queue.sort((a, b) => a.at - b.at);
    };
    const runQueue = () => {
      while (queue.length && queue[0].at <= scene.clock) {
        const { k, down } = queue.shift()!;
        if (down) {
          k.hower = true;
          k.click = true;
        } else {
          k.click = false;
          k.hower = k.over;
        }
        k.settle();
      }
    };

    // ---- Loop, paused while the hero is off screen
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let nextWave = reduce ? Infinity : 0.5;
    let dir = 1;
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      scene.clock += dt;
      if (scene.clock >= nextWave) {
        wave(dir);
        dir = -dir;
        nextWave = scene.clock + 5.5;
      }
      runQueue();
      for (const k of keys) k.advance(dt);

      const dpr = canvas.width / Math.max(1, cssW);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.transform(...view);
      for (const k of keys) k.draw(ctx);
      if (visible) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(canvas);
    raf = requestAnimationFrame(frame);
    setReady(true);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [avoidSelector]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`block h-full w-full transition-opacity duration-1000 ease-out ${ready ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}
