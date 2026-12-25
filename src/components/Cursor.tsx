import { useEffect, useRef } from 'react';
import { gsap } from '../lib/scroll';
import { finePointer, lite, reducedMotion } from '../lib/device';
import { sound } from '../lib/sound';
import './Cursor.css';

// A nozzle crosshair. Over links it becomes a ring with an action label; over
// [data-cursor="dim"] it shows a W × H dimension callout; over 3D it shows "drag".
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const dim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!finePointer || lite) return;
    document.documentElement.classList.add('has-cursor');
    const d = dot.current!, r = ring.current!, lb = label.current!, dm = dim.current!;
    const fast = reducedMotion() ? 0.01 : 0.12;
    const xD = gsap.quickTo(d, 'x', { duration: 0.01 }), yD = gsap.quickTo(d, 'y', { duration: 0.01 });
    const xR = gsap.quickTo(r, 'x', { duration: fast * 3, ease: 'power3' }), yR = gsap.quickTo(r, 'y', { duration: fast * 3, ease: 'power3' });
    let current: Element | null = null;
    let shown = false;
    let lastX = -1, lastY = -1;
    const targetAt = (el: Element | null) => {
      const t = el?.closest?.('[data-cursor], a, button, [role="button"], input, textarea, select, label') ?? null;
      if (t && t.matches('input, textarea, select')) t.setAttribute('data-cursor', 'text');
      return t;
    };

    const setState = (target: Element | null) => {
      if (target === current) return;
      current = target;
      r.classList.remove('is-link', 'is-drag', 'is-dim', 'is-text');
      lb.textContent = '';
      dm.style.opacity = '0';
      if (!target) return;
      const mode = target.getAttribute('data-cursor');
      if (mode === 'drag') { r.classList.add('is-drag'); lb.textContent = target.getAttribute('data-cursor-label') || ''; }
      else if (mode === 'dim') {
        r.classList.add('is-dim');
        const b = target.getBoundingClientRect();
        dm.textContent = target.getAttribute('data-dim') || `${Math.round(b.width)} × ${Math.round(b.height)} px`;
        dm.style.opacity = '1';
      } else if (mode === 'text') r.classList.add('is-text');
      else { r.classList.add('is-link'); lb.textContent = target.getAttribute('data-cursor-label') || ''; sound.play('tick'); }
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!shown) { shown = true; d.style.opacity = '1'; r.style.opacity = '1'; }
      lastX = e.clientX; lastY = e.clientY;
      xD(e.clientX); yD(e.clientY); xR(e.clientX); yR(e.clientY);
      dm.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`;
      setState(targetAt(e.target as Element));
    };
    // Scrolling moves the page under a still mouse: re-check what's under it so no label gets stuck.
    let scrollRaf = 0;
    const onScroll = () => {
      if (!shown || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; setState(targetAt(document.elementFromPoint(lastX, lastY))); });
    };
    const down = () => r.classList.add('is-down');
    const up = () => r.classList.remove('is-down');
    const leave = () => { shown = false; d.style.opacity = '0'; r.style.opacity = '0'; };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  if (!finePointer || lite) return null;
  return (
    <div className="cursor" aria-hidden="true">
      <div className="c-ring" ref={ring}><span className="c-label" ref={label} /></div>
      <div className="c-dot" ref={dot} />
      <div className="c-dim" ref={dim} />
    </div>
  );
}
