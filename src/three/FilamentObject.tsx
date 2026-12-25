import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Scene } from './Scene';
import { PresentationControls } from '@react-three/drei';
import * as THREE from 'three';
import { gearShape, BRAND } from './common';
import { isTouch, lite } from '../lib/device';
import { useStore } from '../lib/store';
import { sound } from '../lib/sound';

export type Finish = { roughness: number; clearcoat: number; transmission: number; squish: boolean };
export const FINISH: Record<string, Finish> = {
  PLA: { roughness: 0.42, clearcoat: 0.3, transmission: 0, squish: false },
  PETG: { roughness: 0.18, clearcoat: 0.9, transmission: 0, squish: false },
  TPU: { roughness: 0.85, clearcoat: 0, transmission: 0, squish: true },
  ABS: { roughness: 0.62, clearcoat: 0.1, transmission: 0, squish: false },
  ASA: { roughness: 0.7, clearcoat: 0.05, transmission: 0, squish: false },
};
const LAYERS = 22, LH = 0.03;

function Gear({ colors, finish, draft }: { colors: string[]; finish: Finish; draft: boolean }) {
  const inst = useRef<THREE.InstancedMesh>(null);
  const grp = useRef<THREE.Group>(null);
  const squash = useRef(0);
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(gearShape(16, 1, 0.14, 0.26), { depth: LH * 0.85, bevelEnabled: false, curveSegments: 10 });
    g.rotateX(-Math.PI / 2); return g;
  }, []);
  const mat = useMemo(() => (lite ? new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }) : new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.4 })), []);
  useEffect(() => {
    mat.roughness = finish.roughness; if (mat instanceof THREE.MeshPhysicalMaterial) mat.clearcoat = finish.clearcoat;
    mat.wireframe = draft; mat.needsUpdate = true;
  }, [finish, draft, mat]);
  useEffect(() => {
    const m = inst.current!; const d = new THREE.Object3D(); const c = new THREE.Color();
    for (let i = 0; i < LAYERS; i++) {
      d.position.set(0, i * LH - (LAYERS * LH) / 2, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      const band = colors.length > 1 ? colors[Math.floor((i / LAYERS) * colors.length)] : colors[0];
      m.setColorAt(i, c.set(band));
    }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [colors]);
  useFrame((_, dt) => {
    if (!grp.current) return;
    grp.current.rotation.y += dt * 0.35;
    squash.current = Math.max(0, squash.current - dt * 2.2);
    const s = finish.squish ? Math.sin(squash.current * Math.PI * 3) * squash.current * 0.35 : 0;
    grp.current.scale.set(1 + s * 0.5, 1 - s, 1 + s * 0.5);
  });
  return (
    <group ref={grp} rotation={[0.55, 0, 0.1]} onPointerDown={() => { squash.current = 1; if (finish.squish) sound.play('pop'); }}>
      <instancedMesh ref={inst} args={[geo, mat, LAYERS]} frustumCulled={false} />
    </group>
  );
}

export default function FilamentObject({ colors, material }: { colors: string[]; material: keyof typeof FINISH }) {
  const { draft } = useStore();
  return (
    <Scene camera={{ position: [0, 1.4, 4.4], fov: 32 }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[-3, 5, 4]} intensity={2.4} />
      <directionalLight position={[3, -1, 2]} intensity={0.6} color="#9fb4ff" />
      <directionalLight position={[0, 2, -3]} intensity={0.9} color={BRAND.yellow} />
      {isTouch
        ? <Gear colors={colors} finish={FINISH[material]} draft={draft} />
        : (
          <PresentationControls global={false} cursor={false} snap speed={1.5} polar={[-0.6, 0.6]}>
            <Gear colors={colors} finish={FINISH[material]} draft={draft} />
          </PresentationControls>
        )}
    </Scene>
  );
}
