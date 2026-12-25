import { Fragment, createElement, useEffect, useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '../lib/scroll';
import { reducedMotion } from '../lib/device';
import { useStore } from '../lib/store';

// Kinetic headline: each word rises out of its own clipped line, built bottom-up like a print.
// Arabic is split by word only so letters stay joined.
export function Kinetic({ text, as = 'h2', className = '', delay = 0, immediate = false, stagger = 0.06 }: {
  text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; delay?: number; immediate?: boolean; stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const { lang } = useStore();
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const words = el.querySelectorAll<HTMLElement>('.kw-i');
    if (reducedMotion()) { gsap.set(words, { yPercent: 0, opacity: 1 }); return; }
    gsap.set(words, { yPercent: 115, rotate: lang === 'ar' ? 0 : 4, opacity: 1 });
    const play = () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 0.7, ease: 'expo.out', stagger, delay });
    if (immediate) { const tw = play(); return () => { tw.kill(); }; }
    const st = ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: play });
    return () => st.kill();
  }, [text, lang, delay, immediate, stagger]);
  const words = text.split(' ');
  return createElement(as, { ref, className: `kinetic ${className}`, 'aria-label': text },
    words.map((w, i) => (
      <Fragment key={i + w}>
        <span className="kw" aria-hidden="true"><span className="kw-i">{w}</span></span>
        {i < words.length - 1 ? ' ' : null}
      </Fragment>
    )));
}

// Scroll reveal for anything with [data-reveal]
export function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-in])'));
    if (reducedMotion()) { els.forEach(e => e.setAttribute('data-in', '')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) {
        const d = Number((en.target as HTMLElement).dataset.reveal || 0) * 0.5;
        setTimeout(() => en.target.setAttribute('data-in', ''), d);
        io.unobserve(en.target);
      }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export function SectionHead({ title, lead, children, center = false }: { title: string; lead?: string; children?: ReactNode; center?: boolean }) {
  return (
    <div className={`shead${center ? ' is-center' : ''}`}>
      <Kinetic text={title} className="display-l" />
      {lead && <p className="lead" data-reveal="120">{lead}</p>}
      {children}
    </div>
  );
}
