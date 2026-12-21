import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Scene } from './Scene';
import * as THREE from 'three';
import { roundedPoly, BRAND } from './common';
import { useStore } from '../lib/store';

import { TOWER_LAYERS } from './constants';
export { TOWER_LAYERS };
const LAYER_H = 0.032;

function plateTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1A2230'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5); }
  g.strokeStyle = 'rgba(255,210,63,0.12)'; g.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function Tower({ progress, color, draft }: { progress: { current: number }; color: string; draft: boolean }) {
  const inst = useRef<THREE.InstancedMesh>(null);
  const hot = useRef<THREE.Mesh>(null);
  const nozzle = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const { geo, outline } = useMemo(() => {
    const { shape, outline } = roundedPoly(6, 0.95, 0.16, 0.03);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: LAYER_H * 0.86, bevelEnabled: false, curveSegments: 4 });
    geo.rotateX(-Math.PI / 2);
    return { geo, outline };
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.5 }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const hotMat = useMemo(() => new THREE.MeshStandardMaterial({ color: BRAND.yellow, emissive: new THREE.Color(BRAND.orange), emissiveIntensity: 1.4, roughness: 0.3 }), []);
  useEffect(() => { mat.color.set(color); }, [color, mat]);
  useEffect(() => { mat.wireframe = draft; hotMat.wireframe = draft; }, [draft, mat, hotMat]);

  const transforms = useMemo(() => {
    const arr: { rot: number; scale: number; y: number }[] = [];
    for (let i = 0; i < TOWER_LAYERS; i++) {
      const t = i / (TOWER_LAYERS - 1);
      const profile = 1 + 0.18 * Math.sin(t * Math.PI * 1.15 + 0.2) - 0.1 * t; // vase bulge
      arr.push({ rot: t * Math.PI * 0.7, scale: profile, y: i * LAYER_H });
    }
    return arr;
  }, []);

  useEffect(() => {
    const m = inst.current!; const d = new THREE.Object3D();
    transforms.forEach((tr, i) => { d.position.set(0, tr.y, 0); d.rotation.set(0, tr.rot, 0); d.scale.set(tr.scale, 1, tr.scale); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.instanceMatrix.needsUpdate = true;
    m.count = 0;
  }, [transforms]);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    const p = Math.max(0, Math.min(1, progress.current));
    const n = Math.floor(p * TOWER_LAYERS);
    if (inst.current) inst.current.count = n;
    const top = transforms[Math.min(Math.max(n - 1, 0), TOWER_LAYERS - 1)];
    const printing = n > 0 && n < TOWER_LAYERS;
    if (hot.current) {
      hot.current.visible = printing;
      hot.current.position.set(0, top.y, 0); hot.current.rotation.set(0, top.rot, 0); hot.current.scale.set(top.scale, 1, top.scale);
    }
    if (nozzle.current) {
      const time = state.clock.elapsedTime;
      const idx = Math.floor(((time * 0.35) % 1) * outline.length);
      const o = outline[idx];
      tmp.set(o.x * top.scale, 0, -o.y * top.scale).applyAxisAngle(new THREE.Vector3(0, 1, 0), top.rot);
      const target = printing ? tmp : new THREE.Vector3(1.6, 0, 1.6);
      const ny = (n > 0 ? top.y : 0) + LAYER_H + 0.02;
      nozzle.current.position.lerp(new THREE.Vector3(target.x, ny + (printing ? 0 : 0.6), target.z), 0.25);
    }
    if (root.current) root.current.rotation.y = -0.5 + p * 1.2 + Math.sin(state.clock.elapsedTime * 0.2) * 0.04;
  });

  const plate = useMemo(plateTexture, []);
  return (
    <group ref={root} position={[0, -1.8, 0]}>
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[3.3, 0.1, 3.3]} />
        <meshStandardMaterial map={plate} roughness={0.85} metalness={0.1} wireframe={draft} />
      </mesh>
      <instancedMesh ref={inst} args={[geo, mat, TOWER_LAYERS]} frustumCulled={false} />
      <mesh ref={hot} geometry={geo} material={hotMat} frustumCulled={false} />
      <group ref={nozzle}>
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.07, 0.2, 18]} /><meshStandardMaterial color="#C9A227" metalness={0.8} roughness={0.25} wireframe={draft} /></mesh>
        <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.34, 0.28, 0.34]} /><meshStandardMaterial color="#AEB6C6" metalness={0.7} roughness={0.35} wireframe={draft} /></mesh>
        <mesh position={[0, 0.7, -0.05]}><boxGeometry args={[0.62, 0.42, 0.52]} /><meshStandardMaterial color={BRAND.navy} roughness={0.6} wireframe={draft} /></mesh>
      </group>
    </group>
  );
}

// Pull the camera back on narrow canvases so the whole build plate always fits.
function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const k = aspect >= 1.25 ? 1 : Math.min(1.9, 1.25 / aspect * 1.08);
    camera.position.set(4.8 * k, 2.9 * k, 5.8 * k);
    camera.lookAt(0, -0.35, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

export default function PrintTower({ progress, color }: { progress: { current: number }; color: string }) {
  const { draft } = useStore();
  return (
    <Scene camera={{ position: [4.8, 2.9, 5.8], fov: 30 }} onCreated={({ camera }) => camera.lookAt(0, -0.2, 0)}>
      <ambientLight intensity={0.85} />
      <directionalLight position={[-4, 7, 3]} intensity={2.1} />
      <directionalLight position={[5, 2, -3]} intensity={0.6} color="#9fb4ff" />
      <FitCamera />
      <Tower progress={progress} color={color} draft={draft} />
    </Scene>
  );
}
