import { useEffect, useRef } from 'react';
import { gsap } from '../lib/scroll';
import { reducedMotion } from '../lib/device';
import { sound } from '../lib/sound';
import { IsoCube } from './IsoCube';

// The hero cube for older devices: the brand drawing, awake. It floats, blinks, follows the pointer
// and hops when tapped, with no 3D engine to load.
export function DrawnCube({ awake }: { awake: boolean }) {
  const root = useRef<HTMLButtonElement>(null);
  const cube = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = root.current!;
    let raf = 0, x = 0, y = 0, seen = true, blink = 0;
    // Everything rests while the cube is off screen.
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; el.classList.toggle('is-resting', !seen); });
    io.observe(el);
    const timer = setInterval(() => {
      if (!seen || document.hidden || reducedMotion()) return;
      el.classList.add('is-blink'); blink = window.setTimeout(() => el.classList.remove('is-blink'), 130);
    }, 4200);
    const apply = () => {
      raf = 0;
      el.style.setProperty('--px', `${(x * 6).toFixed(1)}px`);
      el.style.setProperty('--py', `${(y * 7).toFixed(1)}px`);
    };
    const on = (e: PointerEvent) => {
      x = (e.clientX / innerWidth) * 2 - 1; y = (e.clientY / innerHeight) * 2 - 1;
      if (seen && !raf) raf = requestAnimationFrame(apply);
    };
    addEventListener('pointermove', on, { passive: true });
    return () => { io.disconnect(); clearInterval(timer); clearTimeout(blink); removeEventListener('pointermove', on); cancelAnimationFrame(raf); };
  }, []);
  const hop = () => {
    sound.play('tumble');
    if (!cube.current || reducedMotion()) return;
    gsap.killTweensOf(cube.current);
    gsap.timeline()
      .fromTo(cube.current, { y: 0, rotate: 0 }, { y: -46, rotate: 180, duration: 0.3, ease: 'power2.out' })
      .to(cube.current, { y: 0, rotate: 360, duration: 0.4, ease: 'bounce.out' })
      .set(cube.current, { clearProps: 'transform' });
  };
  return (
    <button type="button" className="hero-fallback hero-drawn" ref={root} onClick={hop} aria-label="Kubo">
      <span ref={cube}><IsoCube size={320} mood={awake ? 'idle' : 'sleep'} /></span>
    </button>
  );
}
