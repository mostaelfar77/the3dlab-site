import { createContext, useCallback, useContext, useRef, type ReactNode, type MouseEvent, type AnchorHTMLAttributes } from 'react';
import { useNavigate } from 'react-router-dom';
import { localize, usePath } from '../lib/route';
import { useStore } from '../lib/store';
import { gsap, scrollTo, ScrollTrigger } from '../lib/scroll';
import { reducedMotion } from '../lib/device';
import { sound } from '../lib/sound';
import { IsoCube } from './IsoCube';
import './Transition.css';

type Go = (to: string) => void;
const Ctx = createContext<Go>(() => {});
export const useGo = () => useContext(Ctx);

const BARS = 12;

export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const current = usePath();
  const { lang } = useStore();
  const root = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const go = useCallback<Go>((to) => {
    if (busy.current) return;
    const [path, hash] = to.split('#');
    if (path === current || (path === '' && hash)) { if (hash) scrollTo('#' + hash); else scrollTo(0); return; }
    busy.current = true;
    sound.play('home');
    const el = root.current!;
    const bars = el.querySelectorAll<HTMLElement>('.tr-bar');
    const cube = el.querySelector<HTMLElement>('.tr-cube');
    const rtl = document.documentElement.dir === 'rtl';
    const done = () => { busy.current = false; };
    if (reducedMotion()) {
      gsap.timeline({ onComplete: done })
        .set(el, { visibility: 'visible' }).fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.1 })
        .add(() => { navigate(localize(path || '/', lang)); scrollTo(0, true); })
        .to(el, { opacity: 0, duration: 0.1, delay: 0.05 }).set(el, { visibility: 'hidden', opacity: 1 });
      return;
    }
    const tl = gsap.timeline({ onComplete: done });
    tl.set(el, { visibility: 'visible' })
      .set(bars, { transformOrigin: '50% 100%', scaleY: 0 })
      .to(bars, { scaleY: 1.02, duration: 0.42, ease: 'power3.inOut', stagger: { each: 0.028, from: 'end' } })
      .fromTo(cube, { xPercent: rtl ? 260 : -260, rotate: 0, opacity: 1 }, { xPercent: 0, rotate: rtl ? -360 : 360, duration: 0.55, ease: 'power2.out', onStart: () => sound.play('tumble') }, 0.1)
      .add(() => {
        navigate(localize(path || '/', lang));
        scrollTo(0, true);
        requestAnimationFrame(() => { ScrollTrigger.refresh(); if (hash) setTimeout(() => scrollTo('#' + hash), 400); });
      })
      .set(bars, { transformOrigin: '50% 0%' }, '+=0.12')
      .to(cube, { xPercent: rtl ? -260 : 260, rotate: rtl ? -720 : 720, opacity: 0, duration: 0.55, ease: 'power2.in' })
      .to(bars, { scaleY: 0, duration: 0.5, ease: 'power3.inOut', stagger: { each: 0.028, from: 'start' } }, '<0.05')
      .set(el, { visibility: 'hidden' });
  }, [current, lang, navigate]);

  return (
    <Ctx.Provider value={go}>
      {children}
      <div className="tr" ref={root} aria-hidden="true">
        {Array.from({ length: BARS }, (_, i) => <span className="tr-bar" key={i} style={{ ['--i' as string]: i }} />)}
        <div className="tr-cube"><IsoCube size={120} mood="focus" /></div>
      </div>
    </Ctx.Provider>
  );
}

type TLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; children: ReactNode };
export function TLink({ to, children, onClick, ...rest }: TLinkProps) {
  const go = useGo();
  const { lang } = useStore();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(to);
  };
  return <a href={localize(to, lang)} onClick={handle} {...rest}>{children}</a>;
}
