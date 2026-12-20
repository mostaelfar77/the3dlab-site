import * as THREE from 'three';

// A canvas texture of horizontal FDM layer lines: the brand's texture, in 3D.
export function layerTexture(base: string, line: string, layers = 24, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  const h = size / layers;
  for (let i = 0; i < layers; i++) {
    const y = i * h;
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, 'rgba(255,255,255,0.10)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0)');
    grad.addColorStop(0.92, line);
    grad.addColorStop(1, line);
    g.fillStyle = grad; g.fillRect(0, y, size, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Rounded polygon outline (used for the printed tower)
export function roundedPoly(sides: number, radius: number, round: number, wobble = 0) {
  const s = new THREE.Shape();
  const pts: THREE.Vector2[] = [];
  const steps = 10;
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2, a1 = ((i + 1) / sides) * Math.PI * 2;
    const p0 = new THREE.Vector2(Math.cos(a0), Math.sin(a0)).multiplyScalar(radius);
    const p1 = new THREE.Vector2(Math.cos(a1), Math.sin(a1)).multiplyScalar(radius);
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const p = p0.clone().lerp(p1, t);
      const bulge = Math.sin(t * Math.PI) * round * radius;
      const n = p.clone().normalize();
      pts.push(p.add(n.multiplyScalar(bulge + Math.sin(t * Math.PI * 2) * wobble)));
    }
  }
  s.setFromPoints(pts);
  // inner wall so the top layer reads as a printed perimeter with an open core
  const hole = new THREE.Path();
  hole.setFromPoints(pts.map(p => p.clone().multiplyScalar(0.8)).reverse());
  s.holes.push(hole);
  return { shape: s, outline: pts };
}

export function gearShape(teeth = 14, r = 1, depth = 0.16, hole = 0.32) {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const phase = i % 4;
    const rr = phase === 0 || phase === 3 ? r - depth : r;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h);
  // lightening holes, like a real printed gear
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2, cx = Math.cos(a) * r * 0.56, cy = Math.sin(a) * r * 0.56;
    const p = new THREE.Path(); p.absarc(cx, cy, r * 0.13, 0, Math.PI * 2, true); s.holes.push(p);
  }
  return s;
}

export const BRAND = { orange: '#FF6A1A', shade: '#D2500C', yellow: '#FFD23F', navy: '#101B3D', night: '#070C1F', paper: '#F4F6FA' };
