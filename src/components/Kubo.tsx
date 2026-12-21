import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../lib/store';
import { kubo, type Mood } from '../lib/kubo';
import { gsap } from '../lib/scroll';
import { sound } from '../lib/sound';
import { reducedMotion, isPhone, isTouch } from '../lib/device';
import { useGo } from './Transition';
import { IsoCube } from './IsoCube';
import './Kubo.css';

const NAVY = '#101B3D';
function Face({ mood }: { mood: Mood }) {
  const px = 0, py = 0;
  return (
    <svg viewBox="0 0 100 100" className="kb-face" aria-hidden="true">
      {mood === 'sleep' && <path d="M18 52 q12 10 24 0 M58 52 q12 10 24 0" fill="none" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />}
      {mood === 'dizzy' && <g fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round"><path d="M22 36 l16 16 M38 36 l-16 16 M62 36 l16 16 M78 36 l-16 16" /><path d="M34 78 q6 -6 12 0 t12 0 t12 0" /></g>}
      {(mood === 'idle' || mood === 'focus' || mood === 'wow' || mood === 'wink' || mood === 'smug') && (
        <g>
          {mood === 'wow' ? <><circle cx="30" cy="44" r="16" fill="#fff" /><circle cx="70" cy="44" r="16" fill="#fff" /></>
            : mood === 'focus' || mood === 'smug' ? <><rect x="17" y="38" width="26" height="24" rx="12" fill="#fff" /><rect x="57" y="38" width="26" height="24" rx="12" fill="#fff" /></>
            : <><rect x="17" y="24" width="26" height="42" rx="13" fill="#fff" />{mood !== 'wink' && <rect x="57" y="24" width="26" height="42" rx="13" fill="#fff" />}</>}
          <g className="kb-pupils"><circle cx={30 + px} cy={(mood === 'wow' ? 44 : mood === 'focus' || mood === 'smug' ? 50 : 45) + py * (mood === 'focus' || mood === 'smug' ? .3 : 1)} r={mood === 'wow' ? 7 : 9} fill={NAVY} />
          {mood !== 'wink' && <circle cx={70 + px} cy={(mood === 'wow' ? 44 : mood === 'focus' || mood === 'smug' ? 50 : 45) + py * (mood === 'focus' || mood === 'smug' ? .3 : 1)} r={mood === 'wow' ? 7 : 9} fill={NAVY} />}</g>
          {mood === 'wink' && <path d="M57 46 q13 -12 26 0" fill="none" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />}
          {(mood === 'focus' || mood === 'smug') && <path d={mood === 'focus' ? 'M15 30 l28 6 M85 30 l-28 6' : 'M15 38 h28 M57 38 h28'} stroke={NAVY} strokeWidth="6" strokeLinecap="round" />}
          {mood === 'wow' && <ellipse cx="50" cy="80" rx="6" ry="8" fill={NAVY} />}
          {(mood === 'wink' || mood === 'smug') && <path d="M36 80 q14 8 28 -4" fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />}
        </g>
      )}
    </svg>
  );
}

export function Kubo() {
  const { t, kuboHidden, setKuboHidden, lang } = useStore();
  const loc = useLocation();
  const go = useGo();
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<Mood>('idle');
  const [bubble, setBubble] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [away, setAway] = useState(false);
  const clicks = useRef(0);
  const bubbleTimer = useRef<number>(0);
  const baseMood = useRef<Mood>('idle');
  const said = useRef<Set<string>>(new Set());

  // Arrives after the hero on the home page; straight away elsewhere.
  useEffect(() => {
    const check = () => {
      const hero = document.querySelector('[data-hero]');
      setVisible(!hero || hero.getBoundingClientRect().bottom < innerHeight * 0.45);
    };
    check(); addEventListener('scroll', check, { passive: true });
    const id = setInterval(check, 800);
    return () => { removeEventListener('scroll', check); clearInterval(id); };
  }, [loc.pathname]);

  // On phones Kubo sits over the bottom corner of the page. He steps aside while someone types,
  // or while a form or a grid of cards passes behind him, so he never hides a field or a product.
  useEffect(() => {
    if (!isTouch) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const a = document.activeElement;
      if (a && a.matches('input, textarea, select')) { setAway(true); return; }
      const zoneTop = innerHeight - 170;
      setAway(Array.from(document.querySelectorAll('.qf, .shop-grid, .work-grid, .jobs, .doors-grid'))
        .some(el => { const r = el.getBoundingClientRect(); return r.top < innerHeight - 40 && r.bottom > zoneTop; }));
    };
    const soon = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    addEventListener('scroll', soon, { passive: true }); addEventListener('focusin', soon); addEventListener('focusout', () => setTimeout(soon, 50));
    return () => { removeEventListener('scroll', soon); removeEventListener('focusin', soon); cancelAnimationFrame(raf); };
  }, [loc.pathname]);

  useEffect(() => {
    const el = body.current; if (!el) return;
    gsap.killTweensOf(el);
    if (visible && !kuboHidden) {
      if (reducedMotion()) gsap.set(el, { opacity: 1, y: 0, rotate: 0 });
      else gsap.fromTo(el, { y: -innerHeight * 0.6, rotate: -180, opacity: 1 }, { y: 0, rotate: 0, duration: 0.9, ease: 'bounce.out', onStart: () => sound.play('tumble') });
      if (!said.current.has('hello')) { said.current.add('hello'); setTimeout(() => say(t.kubo.hello, 'wink', 3600), 700); }
    } else gsap.to(el, { opacity: 0, y: 40, duration: 0.3 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, kuboHidden]);

  function say(text: string, m: Mood = 'idle', ms = 3200) {
    clearTimeout(bubbleTimer.current);
    setBubble(text); setMood(m); sound.play('pop');
    bubbleTimer.current = window.setTimeout(() => { setBubble(null); setMood(baseMood.current); }, ms);
  }

  // Bus
  useEffect(() => kubo.on(e => {
    if (e.type === 'say') say(e.text, e.mood, e.ms);
    if (e.type === 'mood') { baseMood.current = e.mood; setMood(e.mood); }
    if (e.type === 'hop') hop();
    if (e.type === 'flip') flip();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  // Pupils follow the pointer: written straight to CSS variables once per frame, no React re-render.
  useEffect(() => {
    let raf = 0, px = 0, py = 0;
    const on = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(apply); };
    const apply = () => {
      raf = 0;
      const el = root.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = px - (r.right - r.width * 0.3), dy = py - (r.bottom - r.height * 0.4);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
      el.style.setProperty('--lx', ((dx / d) * k * 6).toFixed(2) + 'px');
      el.style.setProperty('--ly', ((dy / d) * k * 6).toFixed(2) + 'px');
    };
    addEventListener('pointermove', on, { passive: true });
    return () => { removeEventListener('pointermove', on); cancelAnimationFrame(raf); };
  }, []);

  // Falls asleep after 20 s of no input
  useEffect(() => {
    let timer = 0, asleep = false;
    const wake = () => {
      if (asleep) { asleep = false; setMood(baseMood.current); }
      clearTimeout(timer);
      timer = window.setTimeout(() => { asleep = true; setMood('sleep'); setBubble(null); }, 20000);
    };
    const evs = ['pointermove', 'keydown', 'scroll', 'touchstart'];
    evs.forEach(ev => addEventListener(ev, wake, { passive: true }));
    wake();
    return () => { clearTimeout(timer); evs.forEach(ev => removeEventListener(ev, wake)); };
  }, []);

  // Section reactions
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-kubo]'));
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const key = (en.target as HTMLElement).dataset.kubo!;
        const mood = ((en.target as HTMLElement).dataset.kuboMood || 'idle') as Mood;
        baseMood.current = mood; setMood(mood);
        const line = (t.kubo as Record<string, unknown>)[key];
        if (typeof line === 'string' && !said.current.has(key + lang)) { said.current.add(key + lang); say(line, mood); }
        const yPct = Number((en.target as HTMLElement).dataset.kuboY || 0);
        if (body.current && root.current && !reducedMotion()) {
          gsap.to(root.current, { y: -yPct * innerHeight / 100, duration: 0.9, ease: 'power3.inOut' });
          gsap.fromTo(body.current, { rotate: 0 }, { rotate: yPct ? 360 : 0, duration: 0.9, ease: 'power2.inOut' });
        }
      });
    }, { threshold: 0.5 });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname, lang, t]);

  // Typing "kubo" anywhere
  useEffect(() => {
    let buf = '';
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea')) return;
      buf = (buf + e.key.toLowerCase()).slice(-4);
      if (buf === 'kubo') { flip(); say(t.kubo.named, 'wow'); }
    };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  function hop() {
    if (!body.current || reducedMotion()) return;
    sound.play('tumble');
    gsap.timeline()
      .to(body.current, { y: -26, scaleY: 1.08, scaleX: 0.94, duration: 0.18, ease: 'power2.out' })
      .to(body.current, { y: 0, scaleY: 0.88, scaleX: 1.1, duration: 0.2, ease: 'power2.in' })
      .to(body.current, { scaleY: 1, scaleX: 1, duration: 0.35, ease: 'elastic.out(1, .4)' });
  }
  function flip() {
    if (!body.current || reducedMotion()) return;
    sound.play('tumble');
    gsap.timeline()
      .to(body.current, { y: -60, rotate: 360, duration: 0.6, ease: 'power2.out' })
      .to(body.current, { y: 0, duration: 0.35, ease: 'bounce.out' })
      .set(body.current, { rotate: 0 });
  }

  const onClick = () => {
    clicks.current += 1;
    const n = clicks.current;
    if (n >= 7) {
      clicks.current = 0;
      say(t.kubo.dizzy, 'dizzy', 1600);
      if (body.current && !reducedMotion()) gsap.to(body.current, { rotate: 720, duration: 1.2, ease: 'power2.inOut', onComplete: () => { gsap.set(body.current, { rotate: 0 }); } });
      setTimeout(() => go('/reject-bin'), 1500);
      return;
    }
    hop();
    say(t.kubo.click[Math.min(n - 1, t.kubo.click.length - 1)], n > 3 ? 'smug' : 'wink', 1800);
  };

  if (kuboHidden) {
    return (
      <button className="kb-mini" onClick={() => { setKuboHidden(false); sound.play('pop'); }} aria-label={t.kubo.show} data-cursor-label={t.kubo.show}>
        <IsoCube size={40} mood={null} />
      </button>
    );
  }
  return (
    <div className={`kb${visible ? ' is-on' : ''}${away ? ' is-away' : ''}`} ref={root} aria-hidden={away || undefined}>
      {bubble && <div className="kb-bubble" role="status">{bubble}</div>}
      <div className="kb-body" ref={body}>
        <button className="kb-hit" onClick={onClick} aria-label="Kubo" data-cursor-label="Kubo">
          <div className="kb-stage" style={{ ['--s' as string]: isPhone ? '46px' : '62px' }}>
            <div className="kb-cube">
              <div className="kb-f kb-front"><Face mood={mood} /></div>
              <div className="kb-f kb-right" />
              <div className="kb-f kb-top"><svg viewBox="0 0 40 40" className="kb-curl" aria-hidden="true"><path d="M20 20 c 1 -9 13 -8 9 -15 c -2 -4 -7 -2 -5 2" fill="none" stroke="#FFD23F" strokeWidth="3" strokeLinecap="round" /></svg></div>
              <div className="kb-f kb-back" /><div className="kb-f kb-left" /><div className="kb-f kb-bottom" />
            </div>
          </div>
        </button>
        <span className="kb-shadow" aria-hidden="true" />
        <button className="kb-hide" onClick={() => setKuboHidden(true)} aria-label={t.kubo.hide}>×</button>
      </div>
    </div>
  );
}
