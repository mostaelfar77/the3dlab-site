import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/scroll';
import { IsoCube } from './IsoCube';
import { useStore } from '../lib/store';
import { sound } from '../lib/sound';
import { reducedMotion } from '../lib/device';
import './Loader.css';

// The cube prints itself, opens its eyes, and the layer curtain lifts (brand book: Motion and sound).
export function Loader({ onDone }: { onDone: () => void }) {
  const { t } = useStore();
  const root = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [awake, setAwake] = useState(false);

  useEffect(() => {
    const el = root.current!;
    let seen = false;
    try { seen = sessionStorage.getItem('loaded') === '1'; } catch { /* no storage */ }
    // Short on purpose: people come to send a file, not to watch a loader.
    const minMs = reducedMotion() || seen ? 120 : 420;
    // Never hold the page more than 2.5 s for slow fonts or images.
    const ready = Promise.race([new Promise<void>(r => setTimeout(r, 2500)), Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>(r => (document.readyState === 'complete' ? r() : addEventListener('load', () => r(), { once: true }))),
    ])]);
    const start = performance.now();
    const state = { p: 0 };
    let real = 0.15;
    ready.then(() => { real = 1; });

    const print = el.querySelector<HTMLDivElement>('.ld-print')!;
    const curl = el.querySelector<SVGPathElement>('.iso-curl');
    const topFace = el.querySelector<SVGPolygonElement>('.iso-top');
    if (curl) { curl.style.strokeDasharray = '1'; curl.style.strokeDashoffset = '1'; }
    if (topFace) topFace.style.opacity = '0';

    let raf = 0, lastLayer = -1, finished = false;
    const tick = () => {
      const elapsed = performance.now() - start;
      const timeP = Math.min(1, elapsed / minMs);
      const target = Math.min(timeP, real);
      state.p += (target - state.p) * 0.28;
      if (target === 1 && state.p > 0.995) state.p = 1;
      const p = state.p;
      // body prints bottom-up over 0..0.8, top face 0.8..0.9, curl 0.9..1
      const body = Math.min(1, p / 0.8);
      print.style.clipPath = body >= 1 ? "none" : `inset(${(17 + (1 - body) * 83).toFixed(2)}% 0 0 0)`;
      const layer = Math.floor(body * 14);
      if (layer !== lastLayer) { lastLayer = layer; if (p > 0 && p < .8) sound.play('layer'); }
      if (topFace) topFace.style.opacity = String(Math.max(0, Math.min(1, (p - 0.8) / 0.1)));
      if (curl) curl.style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, (p - 0.9) / 0.1)));
      setPct(Math.round(p * 100));
      if (p >= 1 && !finished) { finished = true; finish(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    function finish() {
      try { sessionStorage.setItem('loaded', '1'); } catch { /* no storage */ }
      setAwake(true);
      sound.play('done');
      const bars = el.querySelectorAll('.ld-bar');
      const tl = gsap.timeline({ delay: reducedMotion() ? 0 : 0.08, onComplete: onDone });
      if (reducedMotion()) { tl.to(el, { opacity: 0, duration: 0.2 }); return; }
      tl.to(el.querySelector('.ld-stage'), { y: -40, opacity: 0, duration: 0.2, ease: 'power3.in' })
        .to(bars, { scaleY: 0, duration: 0.4, ease: 'expo.inOut', stagger: { each: 0.012, from: 'end' } }, '-=0.15')
        .set(el, { pointerEvents: 'none' });
    }
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const statuses = t.loader.status;
  const status = pct < 20 ? statuses[0] : pct < 40 ? statuses[1] : pct < 100 ? `${statuses[2]} ${Math.max(1, Math.round(pct * 1.28))}/128` : statuses[3];
  return (
    <div className="loader" ref={root} role="status" aria-live="polite" aria-label={t.ui.loading}>
      <div className="ld-bars" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <span className="ld-bar" key={i} />)}</div>
      <div className="ld-stage">
        <div className="ld-cube">
          <div style={{ clipPath: 'inset(100% 0 0 0)' }} className="ld-print">
            <IsoCube size={180} layers={14} mood={awake ? 'idle' : 'sleep'} />
          </div>
          <span className="ld-nozzle" style={{ bottom: `${8 + pct * 0.72}%`, opacity: pct >= 80 ? 0 : 1 }} aria-hidden="true" />
        </div>
        <div className="ld-dim" aria-hidden="true">
          <span className="ld-dim-line" style={{ transform: `scaleX(${pct / 100})` }} />
          <span className="ld-dim-val">{(pct * 2.56).toFixed(1)} mm</span>
        </div>
        <p className="ld-status">{status}</p>
      </div>
    </div>
  );
}
