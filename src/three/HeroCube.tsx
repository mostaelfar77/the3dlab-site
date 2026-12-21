import { useEffect, useMemo, useRef } from 'react';
import { isTouch } from '../lib/device';
import { useFrame } from '@react-three/fiber';
import { PresentationControls } from '@react-three/drei';
import { Scene } from './Scene';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import { layerTexture, BRAND } from './common';
import { useStore } from '../lib/store';
import { sound } from '../lib/sound';

const pointer = { x: 0, y: 0 };
if (typeof window !== 'undefined') {
  addEventListener('pointermove', e => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
}

function capsule(w: number, h: number) {
  const r = w / 2, s = new THREE.Shape();
  s.moveTo(-r, -h / 2 + r); s.lineTo(-r, h / 2 - r); s.absarc(0, h / 2 - r, r, Math.PI, 0, true);
  s.lineTo(r, -h / 2 + r); s.absarc(0, -h / 2 + r, r, 0, Math.PI, true);
  return new THREE.ShapeGeometry(s, 16);
}
const EYE_GEO = capsule(0.36, 0.62);
function Eye({ x }: { x: number }) {
  const pupil = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!pupil.current) return;
    pupil.current.position.x += ((pointer.x * 0.06) - pupil.current.position.x) * 0.15;
    pupil.current.position.y += ((-pointer.y * 0.12 - 0.04) - pupil.current.position.y) * 0.15;
  });
  return (
    <group position={[x, 0.1, 0]} name="eye">
      <mesh geometry={EYE_GEO}><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
      <group ref={pupil} position={[0, -0.04, 0.003]}>
        <mesh><circleGeometry args={[0.13, 40]} /><meshBasicMaterial color={BRAND.navy} toneMapped={false} /></mesh>
        <mesh position={[0.045, 0.05, 0.002]}><circleGeometry args={[0.04, 24]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
      </group>
    </group>
  );
}

function Cube({ awake, draft, spin }: { awake: boolean; draft: boolean; spin: { current: number } }) {
  const group = useRef<THREE.Group>(null);
  const face = useRef<THREE.Group>(null);
  const blink = useRef({ next: 2.5, t: 0 });
  const mats = useMemo(() => {
    const side = layerTexture(BRAND.orange, '#E2560D', 14);
    const shade = layerTexture(BRAND.shade, '#A93F08', 14);
    const top = new THREE.MeshStandardMaterial({ color: BRAND.yellow, roughness: 0.5 });
    const m = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: 0.55 });
    // BoxGeometry groups: +x, -x, +y, -y, +z, -z. The face (+z) and its neighbour (-x) are the lit faces.
    return [m(shade), m(side), top, m(shade), m(side), m(shade)];
  }, []);
  useEffect(() => { mats.forEach(m => { m.wireframe = draft; }); }, [draft, mats]);
  const geo = useMemo(() => new RoundedBoxGeometry(2, 2, 2, 5, 0.12), []);
  const curl = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 1.0, 0.05), new THREE.Vector3(0.08, 1.28, 0.02), new THREE.Vector3(0.34, 1.44, -0.05),
      new THREE.Vector3(0.42, 1.68, -0.02), new THREE.Vector3(0.22, 1.8, 0.04), new THREE.Vector3(0.12, 1.68, 0.06),
    ]);
    return new THREE.TubeGeometry(c, 60, 0.035, 10, false);
  }, []);

  useFrame((state, dt) => {
    const g = group.current; if (!g) return;
    const t = state.clock.elapsedTime;
    // a tap adds a spin + hop that decays (touch screens play by tapping, not dragging)
    spin.current = Math.max(0, spin.current - dt * 1.6);
    const s = spin.current, ease = 1 - (1 - s) ** 3;
    g.position.y = Math.sin(t * 1.1) * 0.06 + Math.sin(s * Math.PI) * 0.45;
    g.rotation.y += ((pointer.x * 0.25 + ease * Math.PI * 2) - (g.rotation.y)) * (s > 0 ? 0.25 : 0.04);
    g.rotation.x += ((pointer.y * 0.12) - g.rotation.x) * 0.04;
    // eyes open after the loader, then blink every few seconds
    const f = face.current; if (!f) return;
    const b = blink.current; b.t += dt;
    let open = awake ? 1 : 0.06;
    if (awake && b.t > b.next) { const k = (b.t - b.next) / 0.16; open = k < 1 ? Math.abs(1 - 2 * k) * 0.94 + 0.06 : 1; if (k >= 1) { b.t = 0; b.next = 2 + Math.random() * 4; } }
    f.children.forEach(eye => { eye.scale.y += (open - eye.scale.y) * 0.3; });
  });

  return (
    <group ref={group}>
      <group rotation={[0.5, -0.72, 0]}>
        <mesh geometry={geo} material={mats} />
        <group ref={face} position={[0, 0.02, 1.004]}>
          <Eye x={-0.36} /><Eye x={0.36} />
        </group>
        <mesh geometry={curl}><meshStandardMaterial color={BRAND.yellow} roughness={0.35} wireframe={draft} /></mesh>
      </group>
    </group>
  );
}

export default function HeroCube({ awake }: { awake: boolean }) {
  const { draft } = useStore();
  const spin = useRef(0);
  const tap = () => { spin.current = 1; sound.play('tumble'); };
  const cube = <Cube awake={awake} draft={draft} spin={spin} />;
  return (
    <Scene camera={{ position: [0, 0.4, 7.2], fov: 32 }}>
      <ambientLight intensity={1.15} />
      <directionalLight position={[-4, 7, 5]} intensity={1.9} />
      <directionalLight position={[5, -1, 2]} intensity={0.35} color="#9fb4ff" />
      {isTouch
        ? <group onClick={tap}>{cube}</group>
        : (
          <PresentationControls global={false} cursor={false} snap speed={1.4} zoom={1} rotation={[0, 0, 0]} polar={[-0.5, 0.5]} azimuth={[-Infinity, Infinity]}>
            <group onPointerDown={() => sound.play('click')} onDoubleClick={tap}>{cube}</group>
          </PresentationControls>
        )}
    </Scene>
  );
}
