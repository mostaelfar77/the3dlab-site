import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

// Mounts a 3D scene only when it's near the viewport, and unmounts it when far away,
// so phones never run more than one WebGL context at a time.
export function Lazy3D({ children, className, fallback, margin = '300px', keep = false, ...rest }: {
  children: ReactNode; className?: string; fallback?: ReactNode; margin?: string; keep?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(v => (keep && v) || e.isIntersecting), { rootMargin: margin });
    io.observe(ref.current!); return () => io.disconnect();
  }, [margin, keep]);
  return (
    <div ref={ref} className={className} {...rest}>
      {on ? <Suspense fallback={fallback ?? null}>{children}</Suspense> : fallback}
    </div>
  );
}
