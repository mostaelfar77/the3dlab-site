import { lazy, useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { reducedMotion } from '../lib/device';
import { SITE } from '../config';
import { Lazy3D } from '../components/Lazy3D';
import { TOWER_LAYERS } from '../three/constants';
import './HomeSections.css';

const PrintTower = lazy(() => import('../three/PrintTower'));
const FilamentObject = lazy(() => import('../three/FilamentObject'));

/* ---------- Project-season notice (static) ---------- */
export function SeasonNote() {
  const { t } = useStore();
  return <p className="season-note small"><span className="wa-dot" aria-hidden="true" />{t.season}</p>;
}

/* ---------- Watch a print grow: one screen, plays on its own while visible ---------- */
export function WatchPrint() {
  const { c, t } = useStore();
  const box = useRef<HTMLDivElement>(null);
  const stats = useRef<HTMLDivElement>(null);
  const progress = useRef({ current: reducedMotion() ? 1 : 0 });
  useEffect(() => {
    const el = box.current!; let on = false, raf = 0, t0 = 0;
    const CYCLE = 9000, HOLD = 2500;
    const paint = (p: number) => {
      const n = Math.round(p * TOWER_LAYERS); const s = stats.current; if (!s) return;
      const mins = Math.round(p * 192);
      s.querySelector('[data-k=layer]')!.textContent = `${n} / ${TOWER_LAYERS}`;
      s.querySelector('[data-k=height]')!.textContent = `${(n * 0.2).toFixed(1)} mm`;
      s.querySelector('[data-k=time]')!.textContent = `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
    };
    if (reducedMotion()) { paint(1); return; }
    const loop = (ts: number) => {
      if (!on) { raf = 0; return; }
      if (!t0) t0 = ts;
      const e = (ts - t0) % (CYCLE + HOLD); const p = Math.min(1, e / CYCLE);
      progress.current.current = p; paint(p);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className="sec wp">
      <div className="wrap wp-grid">
        <div className="wp-copy">
          <h2 className="display-l">{c.home.watchTitle}</h2>
          <p className="lead">{c.home.watchLead}</p>
          <div className="wp-stats" ref={stats} aria-hidden="true">
            <div><span>{t.build.layer}</span><b data-k="layer" className="ltr">0 / {TOWER_LAYERS}</b></div>
            <div><span>{t.build.height}</span><b data-k="height" className="ltr">0.0 mm</b></div>
            <div><span>{t.build.time}</span><b data-k="time" className="ltr">0h 00m</b></div>
          </div>
        </div>
        <div className="wp-stage" ref={box}>
          <Lazy3D className="wp-canvas" fallback={<div className="wp-fallback" />}>
            <PrintTower progress={progress.current} color="#FF6A1A" />
          </Lazy3D>
        </div>
      </div>
    </section>
  );
}

/* ---------- Material and colour picker (on /print) ---------- */
const COLOURS = [
  { n: 'Signal orange', c: '#FF6A1A' }, { n: 'Yellow', c: '#FFD23F' }, { n: 'Navy', c: '#22325F' }, { n: 'White', c: '#F2F2EE' },
  { n: 'Black', c: '#1C1D21' }, { n: 'Red', c: '#D7263D' }, { n: 'Sky', c: '#4FA3E0' }, { n: 'Green', c: '#2FAA6A' },
  { n: 'Purple', c: '#7B4FD6' }, { n: 'Silk gold', c: '#C9A227' },
];
const PROPS: Record<string, [number, number, number, number]> = { // stiff, heat, flex, outdoor (0..5)
  PLA: [4, 1, 1, 1], PETG: [3, 3, 2, 3], TPU: [1, 2, 5, 3], ABS: [3, 4, 2, 2], ASA: [3, 4, 2, 5],
};
export function Filament() {
  const { t } = useStore();
  const [mat, setMat] = useState<(typeof SITE.materials)[number]>('PLA');
  const [col, setCol] = useState<string[]>(['#FF6A1A']);
  const m = t.filament.materials[mat];
  return (
    <section className="sec fil" id="materials">
      <div className="wrap fil-grid">
        <div>
          <h2 className="display-l">{t.filament.title}</h2>
          <p className="lead" style={{ marginTop: 10 }}>{t.filament.lead}</p>
          <div className="chips fil-tabs" role="group" aria-label="Materials">
            {SITE.materials.map(k => (
              <button key={k} className="chip" aria-pressed={k === mat} onClick={() => setMat(k)}>{k}</button>
            ))}
          </div>
          <div className="fil-card" key={mat}>
            <p>{m.d}</p>
            <p className="small"><b>{m.best}</b></p>
            <dl className="fil-props">
              {(['stiff', 'heat', 'flex', 'outdoor'] as const).map((p, i) => (
                <div key={p}><dt>{t.filament.props[p]}</dt><dd><span className="fil-meter" style={{ ['--v' as string]: PROPS[mat][i] / 5 }} /></dd></div>
              ))}
            </dl>
          </div>
          <p className="fil-label small">{t.filament.colour}</p>
          <div className="fil-colours">
            {COLOURS.map(c => (
              <button key={c.c} className={`fil-sw${col.length === 1 && col[0] === c.c ? ' is-on' : ''}`} style={{ ['--c' as string]: c.c }}
                aria-label={c.n} title={c.n} onClick={() => setCol([c.c])} />
            ))}
            <button className={`fil-sw fil-multi${col.length > 1 ? ' is-on' : ''}`} aria-label={t.filament.multi} title={t.filament.multi}
              onClick={() => setCol(['#FF6A1A', '#FFD23F', '#22325F', '#F2F2EE'])} />
          </div>
        </div>
        <Lazy3D className="fil-stage" fallback={<div className="fil-fallback" />}>
          <FilamentObject colors={col} material={mat} />
        </Lazy3D>
      </div>
    </section>
  );
}

/* ---------- How it works (a real sequence) ---------- */
export function Steps() {
  const { t } = useStore();
  return (
    <section className="sec steps" id="how">
      <div className="wrap">
        <div className="sec-head"><div><h2 className="display-l">{t.steps.title}</h2><p className="lead">{t.steps.lead}</p></div></div>
        <ol className="steps-list">
          {t.steps.items.map((s, i) => (
            <li key={i}>
              <span className="steps-n ltr">{i + 1}</span>
              <b className="h2">{s.t}</b>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
export function Faq() {
  const { t } = useStore();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="sec faq" id="faq">
      <div className="wrap faq-grid">
        <h2 className="display-l">{t.faq.title}</h2>
        <div className="faq-list">
          {t.faq.items.map((f, i) => (
            <div className={`faq-item${open === i ? ' is-open' : ''}`} key={i}>
              <button className="faq-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                <span>{f.q}</span><span className="faq-x" aria-hidden="true" />
              </button>
              <div className="faq-a"><div><p>{f.a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
