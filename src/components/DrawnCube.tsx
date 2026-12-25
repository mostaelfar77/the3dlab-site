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
    let raf = 0, x = 0, y = 0;
    const apply = () => {
      raf = 0;
      root.current?.style.setProperty('--px', `${(x * 6).toFixed(1)}px`);
      root.current?.style.setProperty('--py', `${(y * 7).toFixed(1)}px`);
    };
    const on = (e: PointerEvent) => {
      x = (e.clientX / innerWidth) * 2 - 1; y = (e.clientY / innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    addEventListener('pointermove', on, { passive: true });
    return () => { removeEventListener('pointermove', on); cancelAnimationFrame(raf); };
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
