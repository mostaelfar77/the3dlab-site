import { createContext, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { isTouch, whenQuiet } from '../lib/device';

// Whether the scene is on screen right now. Scenes pause their render loop when it's false.
export const ActiveCtx = createContext(true);

// Mounts a 3D scene a little before it scrolls into view and pauses it when it leaves.
// Phones also unmount scenes that are far away, so only one or two GPU contexts ever exist.
// The scene starts only when the page is quiet, so opening one never freezes a scroll.
export function Lazy3D({ children, className, fallback, ...rest }: {
  children: ReactNode; className?: string; fallback?: ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    let cancel = () => {};
    const near = new IntersectionObserver(([e]) => {
      cancel();
      if (e.isIntersecting) cancel = whenQuiet(() => setMounted(true));
      else if (isTouch) setMounted(false);
    }, { rootMargin: isTouch ? '80% 0px' : '120% 0px' });
    const vis = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '40px 0px' });
    near.observe(el); vis.observe(el);
    return () => { cancel(); near.disconnect(); vis.disconnect(); };
  }, []);
  return (
    <div ref={ref} className={className} {...rest}>
      {mounted
        ? <ActiveCtx.Provider value={active}><Suspense fallback={fallback ?? null}>{children}</Suspense></ActiveCtx.Provider>
        : fallback}
    </div>
  );
}
