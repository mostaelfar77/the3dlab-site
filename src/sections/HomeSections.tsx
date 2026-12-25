import { lazy, useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { ScrollTrigger, gsap } from '../lib/scroll';
import { finePointer, isPhone, lite, reducedMotion } from '../lib/device';
import { sound } from '../lib/sound';
import { kubo } from '../lib/kubo';
import { SITE } from '../config';
import { SectionHead, Kinetic } from '../components/Kinetic';
import { Lazy3D } from '../components/Lazy3D';
import { IsoCube } from '../components/IsoCube';
import { TLink } from '../components/Transition';
import { IconArrow } from '../components/Icons';
import VariableProximity from '../vendor/reactbits/VariableProximity';
import { TOWER_LAYERS } from '../three/constants';
import './HomeSections.css';

const PrintTower = lazy(() => import('../three/PrintTower'));
const FilamentObject = lazy(() => import('../three/FilamentObject'));
const Exploded = lazy(() => import('../three/Exploded'));

/* ---------- Season marquee ---------- */
export function Season() {
  const { t, dir } = useStore();
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    if (lite) { // one steady slide the graphics chip does by itself
      const a = track.current!.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dir === 'rtl' ? 50 : -50}%)` }], { duration: 48000, iterations: Infinity });
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? a.play() : a.pause()));
      io.observe(track.current!.parentElement!);
      return () => { io.disconnect(); a.cancel(); };
    }
    const el = track.current!; let x = 0, v = 0, last = scrollY, raf = 0, on = false;
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); });
    io.observe(el.parentElement!);
    const loop = () => {
      if (!on) { raf = 0; return; }
      const d = scrollY - last; last = scrollY; v += (d * 0.25 - v) * 0.1;
      x -= (0.6 + Math.abs(v)) * (dir === 'rtl' ? -1 : 1);
      const w = el.scrollWidth / 2;
      if (x < -w) x += w; if (x > 0) x -= w;
      el.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-8, Math.min(8, -v * 0.4))}deg)`;
      raf = requestAnimationFrame(loop);
    };
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [dir]);
  const item = (k: number) => (
    <span className="sm-item" key={k}><IsoCube size={22} curl={false} />{t.season}</span>
  );
  return (
    <div className="season" role="note" aria-label={t.season}>
      <div className="sm-track" ref={track} aria-hidden="true">{[0, 1, 2, 3].map(item)}</div>
    </div>
  );
}

/* ---------- Doors ---------- */
const DOORS = [
  { to: '/students', k: 'students', mood: 'focus' },
  { to: '/individuals', k: 'individuals', mood: 'wink' },
  { to: '/business', k: 'business', mood: 'smug' },
  { to: '/shop', k: 'collectors', mood: 'wow' },
] as const;

export function Doors() {
  const { t, lang, dir } = useStore();
  const tilt = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!finePointer || lite) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty('--rx', `${-y * 6}deg`); e.currentTarget.style.setProperty('--ry', `${x * 8}deg`);
    e.currentTarget.style.setProperty('--mx', `${(x + 0.5) * 100}%`); e.currentTarget.style.setProperty('--my', `${(y + 0.5) * 100}%`);
  };
  const reset = (e: React.PointerEvent<HTMLAnchorElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };
  return (
    <section className="section doors" data-kubo="doors" id="doors">
      <div className="wrap">
        <SectionHead title={t.doors.title} lead={t.doors.lead} />
        <div className="doors-grid">
          {DOORS.map((d, i) => {
            const c = t.doors[d.k];
            return (
              <TLink key={d.to} to={d.to} className="door" data-reveal={i * 90} onPointerMove={tilt} onPointerLeave={reset} data-cursor-label={t.doors.open}
                onMouseEnter={() => sound.play('tick')}>
                <span className="door-glow" aria-hidden="true" />
                <span className="door-cube" aria-hidden="true"><IsoCube size={132} mood={d.mood} /></span>
                <span className="door-body">
                  <span className="door-t">
                    {finePointer && !lite && lang === 'en'
                      ? <VariableProximity label={c.t} fromFontVariationSettings="'wght' 600" toFontVariationSettings="'wght' 900" radius={160} falloff="gaussian" />
                      : c.t}
                  </span>
                  <span className="door-d">{c.d}</span>
                </span>
                <span className="door-go" aria-hidden="true"><IconArrow flip={dir === 'rtl'} /></span>
              </TLink>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Scroll-built print ---------- */
export function BuildScene() {
  const { t, lang } = useStore();
  const sec = useRef<HTMLElement>(null);
  const progress = useRef({ current: 0 });
  const stats = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const el = sec.current!;
    const nums = (n: number) => String(n); // technical readouts stay in Latin digits so '88 / 112' never reorders in RTL
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: self => {
        const p = self.progress; progress.current.current = Math.min(1, p * 1.08);
        const n = Math.floor(Math.min(1, p * 1.08) * TOWER_LAYERS);
        const s = stats.current; if (s) {
          const mins = Math.round((n / TOWER_LAYERS) * 192);
          s.querySelector('[data-k=layer]')!.textContent = `${nums(n)} / ${nums(TOWER_LAYERS)}`;
          s.querySelector('[data-k=height]')!.textContent = `${(n * 0.2).toFixed(1)} mm`;
          s.querySelector('[data-k=time]')!.textContent = `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
          s.querySelector('[data-k=grams]')!.textContent = `${((n / TOWER_LAYERS) * 41.6).toFixed(1)} g`;
        }
        if (bar.current) bar.current.style.transform = `scaleY(${Math.min(1, p * 1.08)})`;
        const nextStep = Math.min(3, Math.floor(p * 4.2));
        setStep(prev => { if (prev !== nextStep) sound.play('layer'); return nextStep; });
      },
    });
    return () => st.kill();
  }, [lang]);
  return (
    <section className="bs" ref={sec} data-kubo="build" data-kubo-mood="focus" data-kubo-y="10" style={{ height: isPhone ? '320vh' : '420vh' }}>
      <div className="bs-sticky">
        <div className="wrap bs-grid">
          <div className="bs-copy">
            <Kinetic text={t.build.title} className="display-l" />
            <p className="lead">{t.build.lead}</p>
            <ol className="bs-steps">
              {t.build.steps.map((s, i) => (
                <li key={i} className={i === step ? 'is-on' : i < step ? 'is-done' : ''}>
                  <span className="bs-n mono ltr">{String(i + 1).padStart(2, '0')}</span>
                  <div><b>{s.t}</b><p>{s.d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="bs-stage">
            <span className="bs-rail" aria-hidden="true"><span ref={bar} /></span>
            <Lazy3D className="bs-canvas" fallback={<div className="bs-fallback" />}>
              <PrintTower progress={progress.current} color="#FF6A1A" />
            </Lazy3D>
            <div className="bs-stats" ref={stats} aria-hidden="true">
              <div><span>{t.build.layer}</span><b data-k="layer" className="ltr">0 / {TOWER_LAYERS}</b></div>
              <div><span>{t.build.height}</span><b data-k="height" className="ltr">0.0 mm</b></div>
              <div><span>{t.build.time}</span><b data-k="time" className="ltr">0h 00m</b></div>
              <div><span>{t.build.grams}</span><b data-k="grams" className="ltr">0.0 g</b></div>
            </div>
            <p className="bs-note small">{t.build.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Filament picker ---------- */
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
  const pick = (k: typeof mat) => { setMat(k); sound.play('click'); if (k === 'TPU') kubo.say(mat === 'TPU' ? t.kubo.filament : 'Squishy. Tap the gear.', 'wow', 2200); };
  return (
    <section className="section fil" data-kubo="filament" data-kubo-mood="wink" id="materials">
      <div className="wrap fil-grid">
        <div>
          <SectionHead title={t.filament.title} lead={t.filament.lead} />
          <div className="fil-tabs" role="group" aria-label={t.quote.material}>
            {SITE.materials.map(k => (
              <button key={k} aria-pressed={k === mat} className={`fil-tab${k === mat ? ' is-on' : ''}`} onClick={() => pick(k)}>{k}</button>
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
                aria-label={c.n} title={c.n} onClick={() => { setCol([c.c]); sound.play('tick'); }} />
            ))}
            <button className={`fil-sw fil-multi${col.length > 1 ? ' is-on' : ''}`} aria-label={t.filament.multi} title={t.filament.multi}
              onClick={() => { setCol(['#FF6A1A', '#FFD23F', '#22325F', '#F2F2EE']); sound.play('done'); }} />
          </div>
        </div>
        <Lazy3D className="fil-stage" data-cursor="drag" data-cursor-label="Spin" fallback={<div className="fil-fallback" />}>
          <FilamentObject colors={col} material={mat} />
        </Lazy3D>
      </div>
    </section>
  );
}

/* ---------- Steps (a real sequence) ---------- */
export function Steps() {
  const { t } = useStore();
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (reducedMotion() || !line.current) return;
    const tw = gsap.fromTo(line.current, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: line.current.parentElement, start: 'top 75%', end: 'bottom 45%', scrub: true } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, []);
  return (
    <section className="section steps" data-kubo="steps" data-kubo-mood="idle" id="how">
      <div className="wrap">
        <SectionHead title={t.steps.title} lead={t.steps.lead} />
        <ol className="steps-list">
          <span className="steps-line" ref={line} aria-hidden="true" />
          {t.steps.items.map((s, i) => (
            <li key={i} data-reveal={i * 110}>
              <span className="steps-n ltr layered">{i + 1}</span>
              <b className="h2">{s.t}</b>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Exploded view ---------- */
export function ExplodedSection() {
  const { t } = useStore();
  const sec = useRef<HTMLElement>(null);
  const progress = useRef({ current: 0 });
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: sec.current!, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => { progress.current.current = s.progress; } });
    return () => st.kill();
  }, []);
  return (
    <section className="xp" ref={sec} data-kubo="exploded" data-kubo-mood="wow" data-kubo-y="10" style={{ height: isPhone ? '240vh' : '300vh' }}>
      <div className="xp-sticky">
        <div className="wrap xp-grid">
          <div className="xp-copy">
            <Kinetic text={t.exploded.title} className="display-l" />
            <p className="lead">{t.exploded.lead}</p>
            <p className="small xp-note">{t.exploded.note}</p>
          </div>
          <Lazy3D className="xp-stage" fallback={<div />}>
            <Exploded progress={progress.current} labels={t.exploded.parts as unknown as { t: string; m: string; d: string }[]} />
          </Lazy3D>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
export function Faq() {
  const { t } = useStore();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section faq" data-kubo="faq" data-kubo-mood="focus" id="faq">
      <div className="wrap faq-grid">
        <SectionHead title={t.faq.title} />
        <div className="faq-list">
          {t.faq.items.map((f, i) => (
            <div className={`faq-item${open === i ? ' is-open' : ''}`} key={i} data-reveal={i * 60}>
              <button className="faq-q" aria-expanded={open === i} onClick={() => { setOpen(open === i ? null : i); sound.play('click'); }}>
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
