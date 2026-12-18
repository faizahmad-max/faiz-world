import { ReactNode, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../materials';
import { useWorldStore } from '../../store/useWorldStore';
import { getRailPoseAtU } from '../train/railwaySpline';
import { soundEngine } from '../../audio/soundEngine';

interface InteractiveBuildingProps {
  id: string;
  position: [number, number, number];
  ringRadius?: number;
  children: ReactNode;
}

export function InteractiveBuildingWrapper({
  id,
  position,
  ringRadius = 3.8,
  children,
}: InteractiveBuildingProps) {
  const hoveredId = useWorldStore((s) => s.hoveredLocationId);
  const selectedId = useWorldStore((s) => s.selectedLocationId);
  const setHovered = useWorldStore((s) => s.setHoveredLocation);
  const selectLocation = useWorldStore((s) => s.selectLocation);

  const isHovered = hoveredId === id;
  const isSelected = selectedId === id;
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const downPos = useRef<{ x: number; y: number } | null>(null);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetScale = isHovered || isSelected ? 1.03 : 1.0;
    if (groupRef.current) {
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, delta * 9));
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.45;
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, isHovered || isSelected ? 0.78 : 0.0, delta * 10);
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    downPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (downPos.current) {
      const dist = Math.hypot(e.clientX - downPos.current.x, e.clientY - downPos.current.y);
      if (dist > 6) return; // Prevent unintended clicking while dragging camera
    }
    soundEngine.playBuildingSelect();
    selectLocation(id);
  };

  return (
    <group position={position}>
      <group
        ref={groupRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          if (useWorldStore.getState().hoveredLocationId === id) {
            setHovered(null);
          }
          document.body.style.cursor = 'auto';
        }}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
      >
        {children}
      </group>

      {/* Subtle architectural selection/hover ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
        <ringGeometry args={[ringRadius - 0.18, ringRadius, 36]} />
        <meshBasicMaterial color={isSelected ? PALETTE.primaryBlue : PALETTE.pastelYellow} transparent opacity={0} />
      </mesh>
    </group>
  );
}

interface WindowGridProps {
  rows: number;
  cols: number;
  width: number;
  height: number;
  position: [number, number, number];
  rotationY?: number;
  lit?: boolean;
  tint?: string;
}

export function WindowGrid({
  rows,
  cols,
  width,
  height,
  position,
  rotationY = 0,
  lit,
  tint = '#FFF4C4',
}: WindowGridProps) {
  const lighting = useWorldStore((s) => s.lighting);
  const shouldGlow = lit || lighting === 'night' || lighting === 'sunset';
  const emissiveStrength = lit ? 0.95 : lighting === 'night' ? 0.75 : lighting === 'sunset' ? 0.35 : 0;

  const paneW = (width * 0.74) / cols;
  const paneH = (height * 0.72) / rows;
  const stepX = width / cols;
  const stepY = height / rows;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const x = -width / 2 + stepX * (c + 0.5);
          const y = -height / 2 + stepY * (r + 0.5);
          // Warm slight variation across windows at night
          const windowLit = shouldGlow && ((r + c) % 3 !== 0 || lit);
          return (
            <mesh key={`${r}-${c}`} position={[x, y, 0]}>
              <boxGeometry args={[paneW, paneH, 0.08]} />
              <meshStandardMaterial
                color={windowLit ? tint : '#8DC1D8'}
                emissive={windowLit ? tint : '#000000'}
                emissiveIntensity={windowLit ? emissiveStrength : 0}
                roughness={0.22}
                metalness={0.15}
              />
            </mesh>
          );
        })
      )}
    </group>
  );
}

export function RooftopTankAndAC({ position }: { position: [number, number, number] }) {
  const fanRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (fanRef.current) fanRef.current.rotation.z += delta * 6;
  });

  return (
    <group position={position}>
      {/* Typical Indian rooftop overhead water tank */}
      <group position={[-0.7, 0, -0.4]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.9, 0.25, 0.9]} />
          <meshStandardMaterial color="#B9B3A6" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.72, 14]} />
          <meshStandardMaterial color="#2A333D" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.32, 0.36, 0.08, 14]} />
          <meshStandardMaterial color="#1F262E" roughness={0.5} />
        </mesh>
      </group>

      {/* Outdoor AC compressor with rotating fan */}
      <group position={[0.7, 0.25, 0.35]}>
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.48, 0.32]} />
          <meshStandardMaterial color="#EDE8DC" roughness={0.65} />
        </mesh>
        <mesh ref={fanRef} position={[-0.1, 0, 0.17]}>
          <cylinderGeometry args={[0.16, 0.16, 0.03, 8]} />
          <meshStandardMaterial color="#3B4856" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

export function SolarPanelArray({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.75, 0.75].map((x, idx) => (
        <group key={idx} position={[x, 0.2, 0]} rotation={[0.35, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.2, 0.06, 0.85]} />
            <meshStandardMaterial color="#1F3B68" metalness={0.55} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <boxGeometry args={[1.12, 0.01, 0.78]} />
            <meshStandardMaterial color="#3461A8" metalness={0.65} roughness={0.18} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CoconutPalm({
  position,
  scale = 1,
  phase = 0,
}: {
  position: [number, number, number];
  scale?: number;
  phase?: number;
}) {
  const crownRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (crownRef.current) {
      const t = state.clock.elapsedTime + phase;
      crownRef.current.rotation.z = Math.sin(t * 1.1) * 0.06;
      crownRef.current.rotation.x = Math.cos(t * 0.9) * 0.04;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Slightly curved segmented trunk */}
      {[0, 1, 2, 3, 4].map((seg) => (
        <mesh
          key={seg}
          position={[seg * 0.08, 0.42 + seg * 0.78, seg * 0.04]}
          rotation={[0.04, 0, -0.06]}
          castShadow
        >
          <cylinderGeometry args={[0.14 - seg * 0.014, 0.17 - seg * 0.014, 0.84, 7]} />
          <meshStandardMaterial color="#8A6242" roughness={0.9} />
        </mesh>
      ))}

      {/* Swaying palm fronds + coconuts */}
      <group ref={crownRef} position={[0.35, 4.15, 0.18]}>
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const angle = (idx / 6) * Math.PI * 2;
          return (
            <group key={idx} rotation={[0, angle, 0]}>
              <mesh position={[0.85, 0.1, 0]} rotation={[0, 0, -0.45]} castShadow>
                <boxGeometry args={[1.75, 0.07, 0.42]} />
                <meshStandardMaterial color={idx % 2 === 0 ? PALETTE.forestGreen : PALETTE.grassGreen} roughness={0.85} />
              </mesh>
            </group>
          );
        })}
        {/* Coconuts */}
        {[
          [0.14, -0.18, 0.12],
          [-0.14, -0.2, 0.08],
          [0.02, -0.22, -0.14],
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]}>
            <sphereGeometry args={[0.13, 8, 8]} />
            <meshStandardMaterial color="#5C4028" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function StylizedTree({
  position,
  scale = 1,
  variant = 'round',
  phase = 0,
}: {
  position: [number, number, number];
  scale?: number;
  variant?: 'round' | 'layered';
  phase?: number;
}) {
  const canopyRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (canopyRef.current) {
      const t = state.clock.elapsedTime + phase;
      canopyRef.current.rotation.z = Math.sin(t * 1.2) * 0.04;
    }
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, 1.4, 7]} />
        <meshStandardMaterial color="#7C5638" roughness={0.9} />
      </mesh>
      <group ref={canopyRef} position={[0, 1.85, 0]}>
        {variant === 'round' ? (
          <>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.95, 1]} />
              <meshStandardMaterial color={PALETTE.forestGreen} roughness={0.88} />
            </mesh>
            <mesh position={[0.45, 0.25, 0.25]} castShadow>
              <dodecahedronGeometry args={[0.62, 1]} />
              <meshStandardMaterial color={PALETTE.grassGreen} roughness={0.88} />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[0, -0.1, 0]} castShadow>
              <coneGeometry args={[1.05, 1.2, 8]} />
              <meshStandardMaterial color={PALETTE.forestGreen} roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.55, 0]} castShadow>
              <coneGeometry args={[0.78, 1.0, 8]} />
              <meshStandardMaterial color={PALETTE.grassGreen} roughness={0.88} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

export function StreetLamp({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const lighting = useWorldStore((s) => s.lighting);
  const lit = lighting === 'night' || lighting === 'sunset';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.065, 2.6, 6]} />
        <meshStandardMaterial color="#3B4856" metalness={0.55} roughness={0.45} />
      </mesh>
      <mesh position={[0.28, 2.55, 0]}>
        <boxGeometry args={[0.62, 0.07, 0.07]} />
        <meshStandardMaterial color="#3B4856" metalness={0.55} roughness={0.45} />
      </mesh>
      <mesh position={[0.52, 2.46, 0]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial
          color={lit ? '#FFE699' : '#ECE8DF'}
          emissive={lit ? '#FFCC66' : '#000000'}
          emissiveIntensity={lit ? 1.6 : 0}
        />
      </mesh>
      {lit && (
        <mesh position={[0.52, 1.3, 0]}>
          <coneGeometry args={[0.95, 2.3, 12, 1, true]} />
          <meshBasicMaterial color="#FFE29A" transparent opacity={lighting === 'night' ? 0.14 : 0.06} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

interface RailwayStationProps {
  u: number;
  label: string;
  accentColor?: string;
  sideOffset?: number;
}

export function RailwayStation({ u, label, accentColor = PALETTE.pastelYellow, sideOffset = 2.65 }: RailwayStationProps) {
  const lighting = useWorldStore((s) => s.lighting);
  const activeDistrict = useWorldStore((s) => s.activeDistrict);
  const pose = useMemo(() => {
    const p = getRailPoseAtU(u);
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(up, p.tangent).normalize();
    const platformPos = p.position.clone().addScaledVector(right, sideOffset);
    return {
      pos: [platformPos.x, 0, platformPos.z] as [number, number, number],
      yaw: p.yaw,
    };
  }, [u, sideOffset]);

  const signalGreen = activeDistrict.toLowerCase().includes(label.toLowerCase().split(' ')[0]);

  return (
    <group position={pose.pos} rotation={[0, pose.yaw, 0]}>
      {/* Raised Concrete Platform */}
      <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.6, 0.7, 9.4]} />
        <meshStandardMaterial color={PALETTE.pavement} roughness={0.86} />
      </mesh>
      {/* Yellow tactile safety edge */}
      <mesh position={[-1.18, 0.71, 0]}>
        <boxGeometry args={[0.2, 0.03, 9.4]} />
        <meshStandardMaterial color={PALETTE.pastelYellow} roughness={0.65} />
      </mesh>

      {/* Station Shed Pillars */}
      {[-3.2, 0, 3.2].map((z, idx) => (
        <mesh key={idx} position={[0.2, 1.85, z]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 2.3, 8]} />
          <meshStandardMaterial color="#4A5664" metalness={0.5} roughness={0.45} />
        </mesh>
      ))}

      {/* Curved Terracotta/Cream Canopy Roof */}
      <mesh position={[0.15, 3.05, 0]} rotation={[0, 0, -0.08]} castShadow>
        <boxGeometry args={[2.7, 0.14, 8.2]} />
        <meshStandardMaterial color={PALETTE.terracotta} roughness={0.75} />
      </mesh>

      {/* Iconic Indian Railways Yellow Station Nameboard */}
      <group position={[0.6, 2.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.12, 0.65, 2.7]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={lighting === 'night' ? accentColor : '#000000'}
            emissiveIntensity={lighting === 'night' ? 0.35 : 0}
            roughness={0.5}
          />
        </mesh>
        {/* Inner black border bar */}
        <mesh position={[-0.07, 0, 0]}>
          <boxGeometry args={[0.02, 0.14, 2.2]} />
          <meshStandardMaterial color={PALETTE.charcoal} />
        </mesh>
      </group>

      {/* Platform Benches */}
      {[-2.1, 2.1].map((z, idx) => (
        <group key={idx} position={[0.6, 0.85, z]}>
          <mesh castShadow>
            <boxGeometry args={[0.5, 0.12, 1.25]} />
            <meshStandardMaterial color="#8A5E3C" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Railway Signal Post at platform departure end */}
      <group position={[-0.95, 0.7, 4.4]}>
        <mesh position={[0, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 2.6, 8]} />
          <meshStandardMaterial color="#3B4856" metalness={0.6} />
        </mesh>
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[0.26, 0.65, 0.2]} />
          <meshStandardMaterial color="#202B35" />
        </mesh>
        {/* Green / Red Signal Aspects */}
        <mesh position={[0, 2.64, -0.11]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial
            color={signalGreen ? '#4ADE80' : '#334155'}
            emissive={signalGreen ? '#4ADE80' : '#000000'}
            emissiveIntensity={signalGreen ? 1.8 : 0}
          />
        </mesh>
        <mesh position={[0, 2.38, -0.11]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial
            color={!signalGreen ? '#F87171' : '#334155'}
            emissive={!signalGreen ? '#F87171' : '#000000'}
            emissiveIntensity={!signalGreen ? 1.4 : 0}
          />
        </mesh>
      </group>
    </group>
  );
}
