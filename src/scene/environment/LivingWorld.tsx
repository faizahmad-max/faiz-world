import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../materials';
import { useWorldStore } from '../../store/useWorldStore';

export function LivingWorld() {
  const lighting = useWorldStore((s) => s.lighting);
  const lowPower = useWorldStore((s) => s.lowPowerMode);
  const headlightsOn = lighting === 'night' || lighting === 'sunset';

  const busRef = useRef<THREE.Group>(null);
  const taxiRef = useRef<THREE.Group>(null);
  const autoRef = useRef<THREE.Group>(null);
  const motoRef = useRef<THREE.Group>(null);
  const birdsRef = useRef<THREE.Group>(null);
  const trafficLightNSRef = useRef<THREE.Mesh>(null);
  const trafficLightEWRef = useRef<THREE.Mesh>(null);

  const birdCount = lowPower ? 4 : 8;
  const birds = useMemo(
    () =>
      Array.from({ length: birdCount }).map((_, i) => ({
        radius: 16 + (i % 3) * 8,
        speed: 0.25 + (i % 4) * 0.07,
        height: 12 + (i % 3) * 2.5,
        phase: i * 1.1,
      })),
    [birdCount]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Traffic light cycles every 8 seconds (0..4 EW Green, 4..8 NS Green)
    const ewGreen = Math.floor(t / 5) % 2 === 0;

    if (trafficLightEWRef.current) {
      const mat = trafficLightEWRef.current.material as THREE.MeshStandardMaterial;
      mat.color.set(ewGreen ? '#4ADE80' : '#F87171');
      mat.emissive.set(ewGreen ? '#4ADE80' : '#F87171');
    }
    if (trafficLightNSRef.current) {
      const mat = trafficLightNSRef.current.material as THREE.MeshStandardMaterial;
      mat.color.set(!ewGreen ? '#4ADE80' : '#F87171');
      mat.emissive.set(!ewGreen ? '#4ADE80' : '#F87171');
    }

    // Mumbai BEST Red Bus cruising East-West Avenue (z = 1.2)
    if (busRef.current) {
      const x = ((t * 4.5 + 30) % 78) - 39;
      // Pause near junction x ~ 22 if red light
      const nearRed = !ewGreen && x > 18 && x < 22;
      if (!nearRed) {
        busRef.current.position.x = x;
      }
    }

    // Kaali-Peeli Mumbai Taxi cruising back along East-West Avenue (z = 2.8)
    if (taxiRef.current) {
      const x = 39 - ((t * 5.2) % 78);
      taxiRef.current.position.x = x;
    }

    // Moving Auto-Rickshaw along Tech City -> Mumbai North-South Avenue (x = 23.2)
    if (autoRef.current) {
      const z = ((t * 4.0 + 12) % 44) - 20;
      autoRef.current.position.z = z;
    }

    // Motorcycle along Mumbai Coastal Road
    if (motoRef.current) {
      const x = 6 + ((t * 6.2) % 36);
      motoRef.current.position.x = x;
    }

    // Peaceful circling birds
    if (birdsRef.current) {
      birdsRef.current.children.forEach((b, idx) => {
        const spec = birds[idx];
        if (!spec) return;
        const a = t * spec.speed + spec.phase;
        b.position.set(
          Math.cos(a) * spec.radius,
          spec.height + Math.sin(t * 2.5 + idx) * 0.4,
          Math.sin(a) * (spec.radius * 0.72)
        );
        b.rotation.y = -a;
      });
    }
  });

  return (
    <group>
      {/* Traffic Light Signal at Tech City / Mumbai Crossroads (24, 0, 2) */}
      <group position={[21.5, 0.1, 4.6]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 2.8, 6]} />
          <meshStandardMaterial color={PALETTE.charcoal} />
        </mesh>
        <mesh position={[0, 2.7, 0]}>
          <boxGeometry args={[0.35, 0.65, 0.35]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh ref={trafficLightEWRef} position={[-0.19, 2.82, 0]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color="#4ADE80" emissive="#4ADE80" emissiveIntensity={1.5} />
        </mesh>
        <mesh ref={trafficLightNSRef} position={[0, 2.6, 0.19]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color="#F87171" emissive="#F87171" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Indian Red BEST Bus */}
      <group ref={busRef} position={[-10, 0.14, 1.1]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.35, 1.1, 3.2]} />
          <meshStandardMaterial color={PALETTE.busRed} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.9, 0.08]}>
          <boxGeometry args={[1.37, 0.36, 2.8]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.2} />
        </mesh>
        {headlightsOn && (
          <mesh position={[0, 0.42, 1.62]}>
            <boxGeometry args={[0.9, 0.15, 0.05]} />
            <meshStandardMaterial color="#FEF9C3" emissive="#FACC15" emissiveIntensity={1.8} />
          </mesh>
        )}
      </group>

      {/* Mumbai Kaali-Peeli Taxi */}
      <group ref={taxiRef} position={[12, 0.14, 2.9]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[1.05, 0.48, 2.1]} />
          <meshStandardMaterial color={PALETTE.charcoal} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.72, -0.05]} castShadow>
          <boxGeometry args={[0.92, 0.34, 1.15]} />
          <meshStandardMaterial color={PALETTE.pastelYellow} roughness={0.5} />
        </mesh>
        {headlightsOn && (
          <mesh position={[0, 0.38, 1.07]}>
            <boxGeometry args={[0.7, 0.12, 0.04]} />
            <meshStandardMaterial color="#FEF9C3" emissive="#FACC15" emissiveIntensity={1.6} />
          </mesh>
        )}
      </group>

      {/* Moving Auto-Rickshaw */}
      <group ref={autoRef} position={[23.1, 0.14, 5]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.88, 0.5, 1.35]} />
          <meshStandardMaterial color={PALETTE.autoGreen} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.84, -0.05]} castShadow>
          <boxGeometry args={[0.84, 0.44, 1.2]} />
          <meshStandardMaterial color={PALETTE.pastelYellow} roughness={0.6} />
        </mesh>
      </group>

      {/* Motorcycle on Coastal Road */}
      <group ref={motoRef} position={[18, 0.14, 22.8]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[0.32, 0.42, 1.05]} />
          <meshStandardMaterial color={PALETTE.primaryBlue} />
        </mesh>
        <mesh position={[0, 0.72, -0.05]}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshStandardMaterial color={PALETTE.softWhite} />
        </mesh>
      </group>

      {/* Flying Birds */}
      <group ref={birdsRef}>
        {birds.map((_, idx) => (
          <group key={idx}>
            <mesh rotation={[0, 0, 0.3]} position={[-0.2, 0, 0]}>
              <boxGeometry args={[0.42, 0.04, 0.14]} />
              <meshStandardMaterial color="#FFFDF5" />
            </mesh>
            <mesh rotation={[0, 0, -0.3]} position={[0.2, 0, 0]}>
              <boxGeometry args={[0.42, 0.04, 0.14]} />
              <meshStandardMaterial color="#FFFDF5" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Electric Poles along Boisar-Campus Road */}
      {[-34.6, -24, -10, 6].map((x, idx) => (
        <group key={idx} position={[x, 0.1, -0.5]}>
          <mesh position={[0, 1.5, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 3.0, 6]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
          <mesh position={[0, 2.85, 0]}>
            <boxGeometry args={[0.9, 0.06, 0.06]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
