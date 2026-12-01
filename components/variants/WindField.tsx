'use client';

import { useEffect, useRef } from 'react';

/** the gold each field draws its streamlines in, and how strongly, by the ground it sits on */
const tones = {
  cream: { line: [138, 106, 50], alpha: 0.42 },
  green: { line: [216, 184, 120], alpha: 0.55 },
} as const;

/** a gust: where it is, the points it passed (redrawn whole every frame), its weight and its life */
type Particle = { x: number; y: number; age: number; life: number; width: number; trail: number[] };
const TRAIL = 90;
/** a trail is drawn in this many pieces, faintest at the tail, so each gust tapers */
const PIECES = 5;

/**
 * The amihan, the north-east monsoon: slow gold streamlines curving from the top right to the bottom left, bending
 * round the pointer and fading behind the text named by `avoid`. A settled frame is drawn at once; it then moves
 * only while on screen and visible. With reduced motion the settled frame is all there is.
 */
export function WindField({ tone, className, avoid }: { tone: keyof typeof tones; className?: string; avoid?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { line, alpha } = tones[tone];
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, running = false, t = 0;
    let parts: Particle[] = [];
    let quiet: DOMRect[] = [];
    const pointer = { x: -1e4, y: -1e4 };

    const spawn = (p: Particle, anywhere: boolean) => {
      // new air enters along the top and right edges, the way the amihan comes in from the north-east
      if (anywhere) { p.x = Math.random() * w; p.y = Math.random() * h; }
      else if (Math.random() < w / (w + h)) { p.x = Math.random() * w * 1.2; p.y = -4; }
      else { p.x = w + 4; p.y = Math.random() * h; }
      p.age = 0; p.life = 260 + Math.random() * 320; p.width = 0.6 + Math.random() * 1.1; p.trail = [];
    };

    /** the text boxes the wind passes behind, in canvas coordinates, with a little air round them */
    const measureQuiet = () => {
      const scope = canvas.parentElement;
      if (!avoid || !scope) { quiet = []; return; }
      const c = canvas.getBoundingClientRect();
      quiet = [...scope.querySelectorAll(avoid)].map((el) => {
        const r = el.getBoundingClientRect();
        return new DOMRect(r.left - c.left - 16, r.top - c.top - 12, r.width + 32, r.height + 24);
      });
    };
    const inQuiet = (x: number, y: number) => quiet.some((r) => x > r.left && x < r.right && y > r.top && y < r.bottom);

    /** the wind at a point: south-west, in long slow curves, with a bend round the pointer */
    const flow = (x: number, y: number) => {
      const swirl = Math.sin(x * 0.0019 + t * 0.00012) * Math.cos(y * 0.0026 - t * 0.0001) * 0.85
        + Math.sin((x + y) * 0.0011 + t * 0.00007) * 0.35;
      const a = (3 * Math.PI) / 4 + swirl;
      let vx = Math.cos(a), vy = Math.sin(a);
      const dx = x - pointer.x, dy = y - pointer.y, d = Math.hypot(dx, dy);
      if (d < 150) { const k = (1 - d / 150) * 2; vx += (dx / d) * k; vy += (dy / d) * k; }
      return [vx * 1.05, vy * 1.05] as const;
    };

    const step = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const p of parts) {
        const [vx, vy] = flow(p.x, p.y);
        p.trail.push(p.x, p.y);
        if (p.trail.length > TRAIL * 2) p.trail.splice(0, 2);
        p.x += vx; p.y += vy; p.age++;
        const life = Math.min(1, p.age / 60, (p.life - p.age) / 60);
        const n = p.trail.length / 2;
        if (life > 0 && n > 3) {
          ctx.lineWidth = p.width;
          const size = Math.ceil(n / PIECES);
          for (let k = 0; k < PIECES; k++) {
            const from = k * size, to = Math.min(n - 1, (k + 1) * size);
            if (to <= from) continue;
            const mid = (from + to) >> 1;
            const fade = ((k + 1) / PIECES) ** 1.6 * (inQuiet(p.trail[mid * 2], p.trail[mid * 2 + 1]) ? 0.12 : 1);
            ctx.strokeStyle = `rgba(${line.join(',')}, ${(alpha * life * fade).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(p.trail[from * 2], p.trail[from * 2 + 1]);
            for (let i = from + 1; i <= to; i++) ctx.lineTo(p.trail[i * 2], p.trail[i * 2 + 1]);
            if (k === PIECES - 1) ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        }
        if (p.age > p.life || p.x < -8 || p.y > h + 8 || p.x > w + 12) spawn(p, false);
      }
      t += 16;
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(120, (w * h) / 7000));
      parts = Array.from({ length: count }, () => {
        const p: Particle = { x: 0, y: 0, age: 0, life: 0, width: 1, trail: [] };
        spawn(p, true); p.age = Math.random() * p.life * 0.5; return p;
      });
      measureQuiet();
      // a settled frame straight away, so the field is there before (or without) any animation
      for (let i = 0; i < TRAIL; i++) step();
    };

    const loop = () => { step(); raf = requestAnimationFrame(loop); };
    const start = () => { if (!running && !calm) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (calm) return () => ro.disconnect();

    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()));
    io.observe(canvas);
    const onVisible = () => (document.hidden ? stop() : start());
    const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      stop(); io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pointermove', onMove);
    };
  }, [tone, avoid]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
