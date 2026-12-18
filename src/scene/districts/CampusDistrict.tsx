import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createRoundedBoxGeometry, PALETTE, SHARED_MATERIALS } from '../materials';
import {
  InteractiveBuildingWrapper,
  RailwayStation,
  SolarPanelArray,
  StreetLamp,
  StylizedTree,
  WindowGrid,
} from '../components/BuildingHelpers';
import { useWorldStore } from '../../store/useWorldStore';

export function CampusDistrict() {
  const labActive = useWorldStore((s) => s.worldTriggers.labScreensActive);
  const selectedId = useWorldStore((s) => s.selectedLocationId);
  const lighting = useWorldStore((s) => s.lighting);

  const mainAcademicGeo = useMemo(() => createRoundedBoxGeometry(8.8, 4.4, 4.6, 0.3, 0.1), []);
  const wingGeo = useMemo(() => createRoundedBoxGeometry(3.4, 3.6, 4.2, 0.25, 0.08), []);
  const labGeo = useMemo(() => createRoundedBoxGeometry(5.6, 3.2, 4.4, 0.3, 0.08), []);
  const canteenGeo = useMemo(() => createRoundedBoxGeometry(4.2, 2.2, 3.2, 0.22, 0.07), []);

  const studentsRef = useRef<THREE.Group>(null);
  const screensGlow = labActive || selectedId === 'computer-lab' || lighting === 'night';

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (studentsRef.current) {
      studentsRef.current.children.forEach((student, idx) => {
        const angle = t * (0.4 + idx * 0.08) + idx * 1.8;
        const r = 3.2 + (idx % 2) * 1.4;
        student.position.x = -24 + Math.cos(angle) * r;
        student.position.z = -17 + Math.sin(angle) * (r * 0.55);
        student.rotation.y = -angle;
      });
    }
  });

  return (
    <group>
      {/* Campus Railway Halt aligned to u = 0.275 */}
      <RailwayStation u={0.275} label="CAMPUS" accentColor="#86EFAC" />

      {/* INTERACTIVE LOCATION — THEEM COLLEGE OF ENGINEERING */}
      <InteractiveBuildingWrapper id="theem-college" position={[-28, 0, -22]} ringRadius={5.8}>
        <group>
          {/* Elevated Campus Terrace */}
          <mesh position={[0, 0.18, 0]} receiveShadow castShadow material={SHARED_MATERIALS.pavement}>
            <boxGeometry args={[14.5, 0.36, 6.8]} />
          </mesh>
          {/* Main Academic Block */}
          <mesh geometry={mainAcademicGeo} position={[0, 0.36, 0]} castShadow receiveShadow material={SHARED_MATERIALS.creamWall} />
          {/* Left & Right Wings */}
          <mesh geometry={wingGeo} position={[-5.4, 0.36, 0.35]} castShadow receiveShadow material={SHARED_MATERIALS.terracotta} />
          <mesh geometry={wingGeo} position={[5.4, 0.36, 0.35]} castShadow receiveShadow material={SHARED_MATERIALS.terracotta} />

          {/* Colonnaded Portico Entrance */}
          <mesh position={[0, 2.35, 2.75]} castShadow material={SHARED_MATERIALS.softWhiteWall}>
            <boxGeometry args={[3.8, 0.38, 1.5]} />
          </mesh>
          {[-1.5, -0.5, 0.5, 1.5].map((x, idx) => (
            <mesh key={idx} position={[x, 1.25, 3.2]} castShadow material={SHARED_MATERIALS.softWhiteWall}>
              <cylinderGeometry args={[0.14, 0.16, 2.1, 10]} />
            </mesh>
          ))}

          {/* College Nameplate / Crest Signboard */}
          <mesh position={[0, 4.9, 2.25]} castShadow>
            <boxGeometry args={[6.2, 0.65, 0.2]} />
            <meshStandardMaterial color={PALETTE.deepNavy} roughness={0.5} />
          </mesh>
          <mesh position={[0, 4.9, 2.36]}>
            <boxGeometry args={[5.7, 0.18, 0.04]} />
            <meshStandardMaterial color={PALETTE.pastelYellow} emissive={PALETTE.pastelYellow} emissiveIntensity={0.25} />
          </mesh>

          {/* Academic Windows */}
          <WindowGrid rows={2} cols={5} width={7.2} height={2.5} position={[0, 3.0, 2.32]} />
          <WindowGrid rows={2} cols={2} width={2.4} height={2.1} position={[-5.4, 2.3, 2.48]} />
          <WindowGrid rows={2} cols={2} width={2.4} height={2.1} position={[5.4, 2.3, 2.48]} />

          {/* Rooftop Solar Panels */}
          <SolarPanelArray position={[-2.2, 4.78, 0]} />
          <SolarPanelArray position={[2.2, 4.78, 0]} />
        </group>
      </InteractiveBuildingWrapper>

      {/* INTERACTIVE LOCATION — COMPUTER LABORATORY (Technical Skills) */}
      <InteractiveBuildingWrapper id="computer-lab" position={[-16, 0, -17]} ringRadius={4.0}>
        <group>
          <mesh position={[0, 0.16, 0]} receiveShadow material={SHARED_MATERIALS.pavement}>
            <boxGeometry args={[6.4, 0.32, 5.2]} />
          </mesh>
          <mesh geometry={labGeo} position={[0, 0.32, 0]} castShadow receiveShadow material={SHARED_MATERIALS.softWhiteWall} />
          {/* Large Glass Facade revealing glowing computer monitors inside */}
          <mesh position={[0, 1.9, 2.23]}>
            <boxGeometry args={[4.4, 1.9, 0.1]} />
            <meshPhysicalMaterial color="#87C4DC" transparent opacity={0.42} roughness={0.1} />
          </mesh>

          {/* Interior Glowing Workstation Screens */}
          {[-1.5, 0, 1.5].map((x, idx) => (
            <group key={idx} position={[x, 1.45, 1.3]}>
              <mesh position={[0, -0.3, 0]}>
                <boxGeometry args={[1.0, 0.1, 0.5]} />
                <meshStandardMaterial color={PALETTE.charcoal} />
              </mesh>
              <mesh position={[0, 0.15, -0.1]}>
                <boxGeometry args={[0.85, 0.52, 0.06]} />
                <meshStandardMaterial
                  color={screensGlow ? '#38BDF8' : '#1E293B'}
                  emissive={screensGlow ? '#38BDF8' : '#0EA5E9'}
                  emissiveIntensity={screensGlow ? 1.45 : 0.35}
                />
              </mesh>
            </group>
          ))}

          {/* Roof Accent & AC */}
          <mesh position={[0, 3.62, 0]} castShadow material={SHARED_MATERIALS.primaryBlue}>
            <boxGeometry args={[5.9, 0.22, 4.7]} />
          </mesh>
        </group>
      </InteractiveBuildingWrapper>

      {/* College Entrance Gate */}
      <group position={[-33.5, 0, -14]}>
        {[-1.5, 1.5].map((x, idx) => (
          <mesh key={idx} position={[x, 1.4, 0]} castShadow material={SHARED_MATERIALS.terracotta}>
            <boxGeometry args={[0.55, 2.8, 0.55]} />
          </mesh>
        ))}
        <mesh position={[0, 2.75, 0]} castShadow material={SHARED_MATERIALS.creamWall}>
          <boxGeometry args={[3.9, 0.5, 0.65]} />
        </mesh>
      </group>

      {/* Campus Canteen & Outdoor Umbrellas */}
      <group position={[-35, 0, -29.5]}>
        <mesh geometry={canteenGeo} castShadow receiveShadow material={SHARED_MATERIALS.pastelYellow} />
        {[-1.2, 1.2].map((x, idx) => (
          <group key={idx} position={[x, 0, 2.6]}>
            <mesh position={[0, 0.9, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 1.8, 6]} />
              <meshStandardMaterial color={PALETTE.charcoal} />
            </mesh>
            <mesh position={[0, 1.75, 0]} castShadow>
              <coneGeometry args={[0.9, 0.4, 8]} />
              <meshStandardMaterial color={idx === 0 ? PALETTE.terracotta : PALETTE.primaryBlue} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Basketball / Sports Court */}
      <group position={[-15, 0.08, -28.5]}>
        <mesh receiveShadow>
          <boxGeometry args={[6.8, 0.12, 4.4]} />
          <meshStandardMaterial color="#C86D51" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[6.4, 0.02, 4.0]} />
          <meshStandardMaterial color="#D97F62" roughness={0.85} />
        </mesh>
        {/* Hoops */}
        {[-3.1, 3.1].map((x, idx) => (
          <mesh key={idx} position={[x, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 2.2, 6]} />
            <meshStandardMaterial color={PALETTE.charcoal} />
          </mesh>
        ))}
      </group>

      {/* College Bus Parking with Yellow/Blue College Bus */}
      <group position={[-33.5, 0.14, -22]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.4, 1.05, 3.3]} />
          <meshStandardMaterial color={PALETTE.pastelYellow} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.85, 0.1]}>
          <boxGeometry args={[1.42, 0.35, 2.9]} />
          <meshStandardMaterial color={PALETTE.deepNavy} roughness={0.3} />
        </mesh>
        {[
          [-0.65, 0.22, 1.0],
          [0.65, 0.22, 1.0],
          [-0.65, 0.22, -1.0],
          [0.65, 0.22, -1.0],
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.16, 10]} />
            <meshStandardMaterial color={PALETTE.charcoal} />
          </mesh>
        ))}
      </group>

      {/* Animated Walking Students */}
      <group ref={studentsRef}>
        {[PALETTE.primaryBlue, PALETTE.terracotta, PALETTE.forestGreen, PALETTE.pastelYellow].map((shirt, idx) => (
          <group key={idx}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <capsuleGeometry args={[0.13, 0.34, 6, 8]} />
              <meshStandardMaterial color={shirt} />
            </mesh>
            <mesh position={[0, 0.82, 0]} castShadow>
              <sphereGeometry args={[0.12, 10, 10]} />
              <meshStandardMaterial color="#C8936E" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Campus Greenery & Lamps */}
      <StylizedTree position={[-21, 0, -28]} variant="round" scale={1.1} phase={0.3} />
      <StylizedTree position={[-11, 0, -23]} variant="layered" scale={1.0} phase={1.1} />
      <StylizedTree position={[-35, 0, -17]} variant="round" scale={0.95} phase={2.4} />
      <StreetLamp position={[-21, 0.1, -13]} rotationY={Math.PI} />
      <StreetLamp position={[-29, 0.1, -13]} rotationY={Math.PI} />
    </group>
  );
}
