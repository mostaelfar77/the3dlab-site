import { useEffect, useRef } from 'react';
import { finePointer, reducedMotion, lowPower } from '../lib/device';

// An isometric dot grid that warps toward the cursor like heat shimmer above a nozzle.
// On touch devices it reacts to scroll velocity instead. Always under 6% contrast.
export function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    let w = 0, h = 0, dpr = 1, raf = 0;
    const spacing = lowPower() ? 40 : 30;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let scrollV = 0, lastY = scrollY, t = 0;
    let color = '16,27,61';
    const readColor = () => { color = getComputedStyle(document.documentElement).getPropertyValue('--grid-dot').trim() || color; };
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.12; mouse.y += (mouse.ty - mouse.y) * 0.12;
      const sy = scrollY; scrollV += ((sy - lastY) - scrollV) * 0.1; lastY = sy;
      const rowH = spacing * Math.sin(Math.PI / 3);
      const off = (sy * 0.15) % (rowH * 2);
      const R = 180;
      for (let row = -2, y = -off; y < h + rowH; row++, y += rowH) {
        const shift = (row & 1) * spacing / 2;
        for (let x = -spacing + shift; x < w + spacing; x += spacing) {
          let px = x, py = y, a = 0.07, r = 1;
          const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
          if (d < R) {
            const f = 1 - d / R, e = f * f;
            px += (dx / (d || 1)) * e * 14 + Math.sin(t * 3 + y * 0.05) * e * 2;
            py += (dy / (d || 1)) * e * 14 - e * 6;
            a += e * 0.32; r += e * 1.1;
          }
          if (!finePointer) py += Math.sin(x * 0.02 + t) * Math.min(8, Math.abs(scrollV) * 0.4);
          ctx.fillStyle = `rgba(${color},${a})`;
          ctx.fillRect(px - r / 2, py - r / 2, r, r);
        }
      }
      t += 0.016;
    };
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const onMove = (e: PointerEvent) => { mouse.tx = e.clientX; mouse.ty = e.clientY; };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && !reducedMotion()) loop(); };
    const mo = new MutationObserver(readColor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    readColor(); resize();
    addEventListener('resize', resize);
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    if (reducedMotion()) draw(); else loop();
    return () => {
      cancelAnimationFrame(raf); mo.disconnect();
      removeEventListener('resize', resize); removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none' }} />;
}
