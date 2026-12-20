import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Scene } from './Scene';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { BRAND, layerTexture } from './common';
import { useStore } from '../lib/store';

type Part = { key: string; y: number; lift: number; node: (draft: boolean) => React.ReactNode };

type LabelRefs = { current: (HTMLDivElement | null)[] };
function Assembly({ progress, labelRefs }: { progress: { current: number }; labelRefs: LabelRefs }) {
  const { draft } = useStore();
  const refs = useRef<(THREE.Group | null)[]>([]);
  const anchor = useMemo(() => new THREE.Vector3(), []);
  const root = useRef<THREE.Group>(null);
  const baseTex = useMemo(() => layerTexture(BRAND.orange, '#E2560D', 18), []);
  const lidTex = useMemo(() => layerTexture('#22325F', '#17224A', 8), []);
  const parts: Part[] = useMemo(() => [
    { key: 'lid', y: 0.62, lift: 1.85, node: d => (<group>
      <RoundedBox args={[3, 0.22, 2]} radius={0.06}><meshStandardMaterial map={lidTex} roughness={0.3} wireframe={d} /></RoundedBox>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.9 + i * 0.22, 0.115, -0.45]}><boxGeometry args={[0.1, 0.01, 0.7]} /><meshBasicMaterial color={BRAND.night} /></mesh>)}
    </group>) },
    { key: 'button', y: 0.86, lift: 2.45, node: d => (<mesh position={[0.9, 0, 0.4]}><cylinderGeometry args={[0.16, 0.18, 0.2, 32]} /><meshStandardMaterial color={BRAND.yellow} roughness={0.9} wireframe={d} /></mesh>) },
    { key: 'bracket', y: 0.35, lift: 1.5, node: d => (<group position={[-0.95, 0, 0.55]} rotation={[0.26, 0, 0]}>
      <RoundedBox args={[0.9, 0.36, 0.08]} radius={0.02}><meshStandardMaterial color="#AEB6C6" roughness={0.4} wireframe={d} /></RoundedBox>
      {[-0.22, 0.22].map(x => <mesh key={x} position={[x, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.12, 28]} /><meshStandardMaterial color="#D9DEE8" metalness={0.6} roughness={0.3} wireframe={d} /></mesh>)}
    </group>) },
    { key: 'pcb', y: 0.12, lift: 0.8, node: d => (<group>
      <RoundedBox args={[2.5, 0.06, 1.6]} radius={0.02}><meshStandardMaterial color="#1E7A4D" roughness={0.6} wireframe={d} /></RoundedBox>
      <mesh position={[0.3, 0.08, 0]}><boxGeometry args={[0.6, 0.1, 0.6]} /><meshStandardMaterial color="#14181f" roughness={0.4} wireframe={d} /></mesh>
      {[-0.8, -0.5, -0.2].map(x => <mesh key={x} position={[x, 0.06, -0.5]}><boxGeometry args={[0.18, 0.06, 0.12]} /><meshStandardMaterial color="#c9c9c9" metalness={0.7} wireframe={d} /></mesh>)}
    </group>) },
    { key: 'base', y: -0.3, lift: 0, node: d => (<group>
      <RoundedBox args={[3, 0.62, 2]} radius={0.08}><meshStandardMaterial map={baseTex} roughness={0.5} wireframe={d} /></RoundedBox>
      {[[-1.2, -0.75], [1.2, -0.75], [-1.2, 0.75], [1.2, 0.75]].map(([x, z]) => <mesh key={x + ':' + z} position={[x, 0.32, z]}><cylinderGeometry args={[0.07, 0.07, 0.12, 16]} /><meshStandardMaterial color={BRAND.shade} wireframe={d} /></mesh>)}
    </group>) },
  ], [baseTex, lidTex]);

  useFrame((state) => {
    const { camera, size } = state;
    const p = Math.max(0, Math.min(1, progress.current));
    // explode on the way in (0..0.5), hold, reassemble near the end (0.85..1)
    const e = p < 0.55 ? THREE.MathUtils.smoothstep(p, 0.05, 0.5) : p > 0.85 ? 1 - THREE.MathUtils.smoothstep(p, 0.85, 1) : 1;
    parts.forEach((pt, i) => {
      const g = refs.current[i]; if (!g) return;
      g.position.y = pt.y + pt.lift * e;
      g.rotation.y = e * (i - 2) * 0.06;
      const l = labelRefs.current[i];
      if (l) {
        // project the part's right edge to the screen and place its DOM label there
        g.updateWorldMatrix(true, false);
        anchor.set(1.75, 0, 0).applyMatrix4(g.matrixWorld).project(camera);
        const x = (anchor.x * 0.5 + 0.5) * size.width, y = (-anchor.y * 0.5 + 0.5) * size.height;
        l.style.opacity = String(Math.max(0, (e - 0.55) / 0.45));
        l.style.transform = `translate(${(x + (1 - e) * 20).toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%)`;
      }
    });
    if (root.current) root.current.rotation.y = -0.6 + p * 0.5 + Math.sin(state.clock.elapsedTime * 0.3) * 0.03;
  });

  return (
    <group ref={root} position={[0, -1.2, 0]}>
      {parts.map((pt, i) => (
        <group key={pt.key} ref={el => { refs.current[i] = el; }}>
          {pt.node(draft)}
        </group>
      ))}
    </group>
  );
}

export default function Exploded({ progress, labels }: { progress: { current: number }; labels: { t: string; m: string; d: string }[] }) {
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  return (
    <>
    <Scene camera={{ position: [6.4, 4.8, 7.6], fov: 32 }} onCreated={({ camera }) => camera.lookAt(1.3, 0.9, 0)}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[-4, 8, 5]} intensity={2.2} />
      <directionalLight position={[5, 1, -2]} intensity={0.6} color="#9fb4ff" />
      <Assembly progress={progress} labelRefs={labelRefs} />
    </Scene>
    <div className="xp-labels" aria-hidden="true">
      {labels.map((lb, i) => (
        <div className="xp-label" key={lb.t} ref={el => { labelRefs.current[i] = el; }}>
          <span className="xp-line" />
          <div><b>{lb.t}</b>{lb.m && lb.m !== '—' && <span className="xp-m">{lb.m}</span>}<span className="xp-d">{lb.d}</span></div>
        </div>
      ))}
    </div>
    </>
  );
}
