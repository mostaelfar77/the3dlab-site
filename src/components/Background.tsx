import { useEffect, useRef } from 'react';
import { finePointer, reducedMotion, lowPower, lite } from '../lib/device';

// An isometric dot grid that warps toward the cursor like heat shimmer above a nozzle.
// Performance: the grid is drawn once into a cached image; each frame only repaints the
// small patch around the cursor, and the loop stops when the mouse is still.
// Phones get the static grid with no animation loop.
export function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!;
    const base = document.createElement('canvas'), bctx = base.getContext('2d')!;
    let w = 0, h = 0, ratio = 1, raf = 0, lastMove = 0;
    const spacing = lowPower() ? 40 : 32, R = 170;
    const rowH = spacing * Math.sin(Math.PI / 3);
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let color = '16,27,61';

    const dots = (fn: (x: number, y: number) => void, x0 = -spacing, y0 = -rowH, x1 = w + spacing, y1 = h + rowH) => {
      const rStart = Math.max(0, Math.floor(y0 / rowH));
      for (let row = rStart, y = rStart * rowH; y < y1; row++, y += rowH) {
        if (y < y0) continue;
        const shift = (row & 1) * spacing / 2;
        const cStart = Math.floor((x0 - shift) / spacing);
        for (let x = cStart * spacing + shift; x < x1; x += spacing) fn(x, y);
      }
    };
    const paintBase = () => {
      color = getComputedStyle(document.documentElement).getPropertyValue('--grid-dot').trim() || color;
      base.width = cv.width; base.height = cv.height;
      bctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      bctx.clearRect(0, 0, w, h);
      bctx.fillStyle = `rgba(${color},0.07)`;
      dots((x, y) => bctx.fillRect(x - 0.5, y - 0.5, 1, 1));
      blit();
    };
    const blit = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(base, 0, 0); };
    const resize = () => {
      ratio = lite ? 1 : Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * ratio); cv.height = Math.round(h * ratio);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      paintBase();
    };
    const frame = () => {
      mouse.x += (mouse.tx - mouse.x) * 0.16; mouse.y += (mouse.ty - mouse.y) * 0.16;
      blit();
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // erase the static dots under the lens, then draw the warped ones
      ctx.save(); ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R + 18, 0, Math.PI * 2); ctx.clip();
      ctx.clearRect(mouse.x - R - 20, mouse.y - R - 20, (R + 20) * 2, (R + 20) * 2);
      dots((x, y) => {
        const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
        let a = 0.07, r = 1, px = x, py = y;
        if (d < R) {
          const e = (1 - d / R) ** 2;
          px += (dx / (d || 1)) * e * 14; py += (dy / (d || 1)) * e * 14 - e * 6;
          a += e * 0.32; r += e * 1.1;
        }
        ctx.fillStyle = `rgba(${color},${a.toFixed(3)})`;
        ctx.fillRect(px - r / 2, py - r / 2, r, r);
      }, mouse.x - R - 40, mouse.y - R - 40, mouse.x + R + 40, mouse.y + R + 40);
      ctx.restore();
      const settled = Math.abs(mouse.tx - mouse.x) < 0.3 && Math.abs(mouse.ty - mouse.y) < 0.3;
      raf = performance.now() - lastMove < 600 || !settled ? requestAnimationFrame(frame) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.tx = e.clientX; mouse.ty = e.clientY; lastMove = performance.now();
      if (mouse.x < -999) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
      if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const mo = new MutationObserver(paintBase);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    resize();
    addEventListener('resize', resize);
    const animate = finePointer && !lite && !reducedMotion();
    if (animate) addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf); mo.disconnect();
      removeEventListener('resize', resize); removeEventListener('pointermove', onMove);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none' }} />;
}
