import { lazy, useEffect, useRef } from 'react';
import { useStore } from '../lib/store';
import { useLoaded } from '../lib/loaded';
import { gsap, ScrollTrigger } from '../lib/scroll';
import { reducedMotion, isTouch } from '../lib/device';
import { Kinetic } from '../components/Kinetic';
import { WhatsAppButton, LinkButton } from '../components/Buttons';
import { Lazy3D } from '../components/Lazy3D';
import { IsoCube } from '../components/IsoCube';
import './Hero.css';

const HeroCube = lazy(() => import('../three/HeroCube'));

export function Hero() {
  const { t, lang } = useStore();
  const loaded = useLoaded();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current; if (!el || !loaded) return;
    const q = gsap.utils.selector(el);
    if (!reducedMotion()) {
      gsap.fromTo(q('.hero-fade'), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.55 });
      gsap.fromTo(q('.hero-stage'), { scale: 0.86, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out', delay: 0.2 });
      gsap.fromTo(q('.hero-dimline'), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.inOut', delay: 0.9, stagger: 0.1 });
      // Desktop only: on scroll the stage drifts and shrinks toward the corner, where Kubo takes over.
      // On touch screens the cube sits at the top of the page, so it just scrolls away normally.
      if (isTouch) return;
      const st = gsap.to(q('.hero-stage'), {
        scale: 0.55, xPercent: lang === 'ar' ? -40 : 40, yPercent: 30, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom 30%', scrub: true },
      });
      return () => { st.scrollTrigger?.kill(); st.kill(); };
    } else gsap.set(q('.hero-fade, .hero-stage'), { opacity: 1 });
  }, [loaded, lang]);
  useEffect(() => { ScrollTrigger.refresh(); }, [lang]);

  return (
    <section className="hero" ref={root} data-hero>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          {loaded ? <Kinetic as="h1" text={t.hero.title} className="display-xl hero-title" immediate delay={0.1} stagger={0.09} /> : <h1 className="display-xl hero-title" style={{ opacity: 0 }}>{t.hero.title}</h1>}
          <p className="lead hero-fade">{t.hero.lead}</p>
          <div className="hero-ctas hero-fade">
            <WhatsAppButton />
            <LinkButton to="/quote">{t.ui.getPrice}</LinkButton>
          </div>
        </div>
        <div className="hero-stage" data-cursor="drag" data-cursor-label={t.ui.drag}>
          <div className="hero-dims" aria-hidden="true">
            <span className="hero-dim hero-dim-x"><span className="hero-dimline" /><b className="ltr">64.0 mm</b></span>
            <span className="hero-dim hero-dim-y"><span className="hero-dimline" /><b className="ltr">64.0 mm</b></span>
          </div>
          <Lazy3D className="hero-canvas" fallback={<div className="hero-fallback"><IsoCube size={320} mood={loaded ? 'idle' : 'sleep'} /></div>}>
            <HeroCube awake={loaded} />
          </Lazy3D>
          <span className="hero-shadow" aria-hidden="true" />
          <span className="hero-grab small hero-fade">{isTouch ? t.hero.tap : t.hero.grab}</span>
        </div>
      </div>
      <div className="wrap hero-foot hero-fade">
        <ul className="hero-specs">
          {t.hero.specs.map(s => <li key={s}><IsoCube size={18} curl={false} />{s}</li>)}
        </ul>
        <span className="hero-scroll small" aria-hidden="true">
          <svg viewBox="0 0 20 40"><path d="M10 2 C 10 14, 16 16, 10 24 S 4 30, 10 38" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" pathLength={1} /></svg>
          {t.ui.scroll}
        </span>
      </div>
    </section>
  );
}
