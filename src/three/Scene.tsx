import { useContext, useEffect, useState, type ReactNode } from 'react';
import { Canvas, useThree, type CameraProps, type RootState } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { ActiveCtx } from '../components/Lazy3D';
import { dpr, lite, lowPower } from '../lib/device';

// On low-power devices the scene is redrawn 30 times a second instead of 60: half the GPU work,
// still smooth for slow floating motion.
function Throttle({ fps, on }: { fps: number; on: boolean }) {
  const invalidate = useThree(s => s.invalidate);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => invalidate(), 1000 / fps);
    return () => clearInterval(id);
  }, [fps, on, invalidate]);
  return null;
}

// Every 3D scene goes through this wrapper:
// - renders only while on screen (frameloop 'never' when scrolled away),
// - drops to 1x resolution if the frame rate falls, and climbs back if it recovers,
// - survives a lost GPU context instead of going blank.
export function Scene({ children, camera, onCreated }: { children: ReactNode; camera: CameraProps; onCreated?: (s: RootState) => void }) {
  const active = useContext(ActiveCtx);
  const [ratio, setRatio] = useState(dpr());
  const [gen, setGen] = useState(0); // bumped after a lost GPU context to rebuild the scene
  const low = lowPower();
  return (
    <Canvas
      key={gen}
      flat
      dpr={ratio}
      frameloop={!active ? 'never' : low ? 'demand' : 'always'}
      camera={camera}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
      onCreated={(s) => {
        s.gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => setGen(g => g + 1), 250); });
        onCreated?.(s);
      }}
    >
      {low && <Throttle fps={30} on={active} />}
      {!lite && <PerformanceMonitor flipflops={3} onDecline={() => setRatio(1)} onIncline={() => setRatio(dpr())} onFallback={() => setRatio(1)} />}
      {children}
    </Canvas>
  );
}
