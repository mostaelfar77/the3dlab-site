import { useEffect, useRef, useState } from 'react';
import { useStore } from '../lib/store';
import { SectionHead } from '../components/Kinetic';
import { sound } from '../lib/sound';
import { isTouch, reducedMotion } from '../lib/device';
import { kubo } from '../lib/kubo';
import { IconPlus } from '../components/Icons';
import './Playground.css';

type Kind = 'cube' | 'gear' | 'nut' | 'tag' | 'kubo';
type MatterNS = typeof import('matter-js');

export function Playground() {
  const { t } = useStore();
  const host = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ add: (k: Kind) => void; clear: () => void; tilt: () => void } | null>(null);
  const [ready, setReady] = useState(false);
  const [needsTiltPermission, setNeedsTilt] = useState(false);

  useEffect(() => {
    const el = host.current!;
    let cleanup: (() => void) | null = null;
    const io = new IntersectionObserver(async ([en]) => {
      if (!en.isIntersecting || cleanup) return;
      io.disconnect();
      const M: MatterNS = (await import('matter-js')).default as unknown as MatterNS;
      cleanup = start(M);
      setReady(true);
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => { io.disconnect(); cleanup?.(); };

    function start(M: MatterNS) {
      const canvas = cv.current!, ctx = canvas.getContext('2d')!;
      const engine = M.Engine.create({ gravity: { x: 0, y: 1, scale: 0.0012 } });
      let W = 0, H = 0, dpr = 1;
      let walls: Matter.Body[] = [];
      const size = () => {
        const r = el.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
        W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        M.Composite.remove(engine.world, walls);
        const th = 200;
        walls = [
          M.Bodies.rectangle(W / 2, H + th / 2 - 2, W * 3, th, { isStatic: true, friction: 0.9 }),
          M.Bodies.rectangle(-th / 2, H / 2, th, H * 4, { isStatic: true }),
          M.Bodies.rectangle(W + th / 2, H / 2, th, H * 4, { isStatic: true }),
          M.Bodies.rectangle(W / 2, -H * 1.5, W * 3, th, { isStatic: true }),
        ];
        M.Composite.add(engine.world, walls);
      };
      size();
      const unit = () => Math.max(34, Math.min(64, W / 14));
      const make = (kind: Kind, x?: number) => {
        const u = unit() * (0.8 + Math.random() * 0.45);
        const px = x ?? W * (0.2 + Math.random() * 0.6), py = -u;
        const opts = { restitution: kind === 'tag' ? 0.2 : 0.35, friction: 0.6, frictionAir: 0.012, angle: Math.random() * 0.6 - 0.3 };
        let b: Matter.Body;
        if (kind === 'gear') b = M.Bodies.circle(px, py, u * 0.62, opts);
        else if (kind === 'nut') b = M.Bodies.polygon(px, py, 6, u * 0.55, opts);
        else if (kind === 'tag') b = M.Bodies.rectangle(px, py, u * 1.5, u * 0.7, { ...opts, chamfer: { radius: u * 0.2 } });
        else b = M.Bodies.rectangle(px, py, u, u, { ...opts, chamfer: { radius: u * 0.12 } });
        (b as Matter.Body & { kind: Kind; u: number }).kind = kind;
        (b as Matter.Body & { kind: Kind; u: number }).u = u;
        M.Composite.add(engine.world, b);
        sound.play('pop');
        return b;
      };
      const kinds: Kind[] = ['cube', 'gear', 'nut', 'tag', 'cube', 'gear', 'kubo'];
      kinds.forEach((k, i) => setTimeout(() => make(k), reducedMotion() ? 0 : 200 + i * 160));

      const mouse = M.Mouse.create(canvas);
      (mouse as unknown as { pixelRatio: number }).pixelRatio = 1;
      const mc = M.MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, damping: 0.1, render: { visible: false } } });
      M.Composite.add(engine.world, mc);
      // let the page scroll over the canvas on touch unless a body is grabbed
      const mm = mouse as unknown as { element: HTMLElement; mousewheel: EventListener };
      mm.element.removeEventListener('wheel', mm.mousewheel);
      M.Events.on(mc, 'startdrag', (ev) => { const e = ev as unknown as { body?: Matter.Body & { kind?: Kind } }; sound.play('click'); if (e.body?.kind === 'kubo') kubo.say(t.kubo.playground, 'wow', 1800); });
      M.Events.on(engine, 'collisionStart', (e: Matter.IEventCollision<Matter.Engine>) => {
        const hard = e.pairs.some(p => Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y) > 5);
        if (hard) sound.play('tumble');
      });

      const colors = getComputedStyle(document.documentElement);
      const draw = () => {
        const ink = colors.getPropertyValue('--ink').trim();
        ctx.clearRect(0, 0, W, H);
        // plate grid
        ctx.strokeStyle = 'rgba(128,140,170,.16)'; ctx.lineWidth = 1;
        const g = W / 16;
        for (let x = g; x < W; x += g) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = H - g; y > 0; y -= g) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        for (const b of M.Composite.allBodies(engine.world)) {
          const k = (b as Matter.Body & { kind?: Kind }).kind; if (!k) continue;
          const u = (b as Matter.Body & { u: number }).u;
          ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle);
          drawBody(ctx, k, u, ink);
          ctx.restore();
        }
      };
      let raf = 0, last = performance.now();
      const loop = (now: number) => {
        const dt = Math.min(32, now - last); last = now;
        M.Engine.update(engine, dt);
        draw(); raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      const onResize = () => size();
      addEventListener('resize', onResize);
      const onTilt = (e: DeviceOrientationEvent) => {
        if (e.gamma == null || e.beta == null) return;
        engine.gravity.x = Math.max(-1, Math.min(1, e.gamma / 35));
        engine.gravity.y = Math.max(-0.2, Math.min(1, e.beta / 45));
      };
      const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      if (isTouch) { if (typeof D.requestPermission === 'function') setNeedsTilt(true); else addEventListener('deviceorientation', onTilt); }
      api.current = {
        add: (k) => make(k),
        clear: () => { M.Composite.allBodies(engine.world).filter(b => !b.isStatic).forEach(b => M.Composite.remove(engine.world, b)); sound.play('home'); },
        tilt: async () => { try { if ((await D.requestPermission!()) === 'granted') { addEventListener('deviceorientation', onTilt); setNeedsTilt(false); } } catch { /* denied */ } },
      };
      return () => { cancelAnimationFrame(raf); removeEventListener('resize', onResize); removeEventListener('deviceorientation', onTilt); M.Engine.clear(engine); };
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const kinds: Kind[] = ['cube', 'gear', 'nut', 'tag', 'kubo'];
  return (
    <section className="section pg" data-kubo="playground" data-kubo-mood="smug" id="playground">
      <div className="wrap">
        <SectionHead title={t.playground.title} lead={t.playground.lead} />
        <div className="pg-tools" data-reveal="150">
          {kinds.map(k => (
            <button key={k} className="pill" onClick={() => api.current?.add(k)} disabled={!ready}><IconPlus />{t.playground.add[k]}</button>
          ))}
          <button className="pill pg-clear" onClick={() => api.current?.clear()} disabled={!ready}>{t.playground.clear}</button>
          {needsTiltPermission && <button className="pill" onClick={() => api.current?.tilt()}>{t.playground.tilt}</button>}
        </div>
        <div className="pg-plate" ref={host} data-cursor="drag" data-cursor-label={t.playground.hint}>
          <canvas ref={cv} aria-label={t.playground.hint} role="img" />
          <div className="pg-dim dim"><span className="ltr">256.0 mm</span></div>
        </div>
      </div>
    </section>
  );
}

function drawBody(ctx: CanvasRenderingContext2D, k: Kind, u: number, ink: string) {
  const layers = (w: number, h: number, color: string) => {
    ctx.save(); ctx.clip(); ctx.strokeStyle = color; ctx.lineWidth = 1;
    for (let y = -h / 2 + 5; y < h / 2; y += 5) { ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.lineTo(w / 2, y); ctx.stroke(); }
    ctx.restore();
  };
  const rr = (w: number, h: number, r: number) => { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); };
  if (k === 'cube' || k === 'kubo') {
    rr(u, u, u * 0.12); ctx.fillStyle = '#FF6A1A'; ctx.fill(); layers(u, u, '#E2560D');
    ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.roundRect(-u / 2, -u / 2, u, u * 0.16, [u * 0.12, u * 0.12, 0, 0]); ctx.fill();
    if (k === 'kubo') {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.roundRect(-u * 0.3, -u * 0.18, u * 0.2, u * 0.36, u * 0.1); ctx.roundRect(u * 0.1, -u * 0.18, u * 0.2, u * 0.36, u * 0.1); ctx.fill();
      ctx.fillStyle = '#101B3D'; ctx.beginPath(); ctx.arc(-u * 0.2, 0.02 * u, u * 0.07, 0, 7); ctx.arc(u * 0.2, 0.02 * u, u * 0.07, 0, 7); ctx.fill();
      ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -u / 2); ctx.bezierCurveTo(2, -u * 0.8, u * 0.3, -u * 0.75, u * 0.2, -u * 0.95); ctx.stroke();
    }
  } else if (k === 'gear') {
    const r = u * 0.62, teeth = 12;
    ctx.beginPath();
    for (let i = 0; i <= teeth * 4; i++) { const a = (i / (teeth * 4)) * Math.PI * 2, ph = i % 4, rr2 = ph === 0 || ph === 3 ? r * 0.82 : r; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
    ctx.closePath(); ctx.fillStyle = '#FFD23F'; ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  } else if (k === 'nut') {
    const r = u * 0.55; ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fillStyle = ink; ctx.fill();
    ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  } else if (k === 'tag') {
    const w = u * 1.5, h = u * 0.7; rr(w, h, u * 0.2); ctx.fillStyle = '#D2500C'; ctx.fill(); layers(w, h, 'rgba(0,0,0,.16)');
    ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(-w / 2 + h * 0.32, 0, h * 0.13, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#fff'; ctx.font = `700 ${h * 0.34}px "Geist Variable", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('3DLAB', w * 0.08, 1);
  }
}
