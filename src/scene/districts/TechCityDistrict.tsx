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

export function TechCityDistrict() {
  const lighting = useWorldStore((s) => s.lighting);

  const aiLabGeo = useMemo(() => createRoundedBoxGeometry(5.2, 3.8, 4.4, 0.5, 0.1), []);
  const startupBaseGeo = useMemo(() => createRoundedBoxGeometry(5.4, 6.2, 4.8, 0.35, 0.1), []);
  const startupTopGeo = useMemo(() => createRoundedBoxGeometry(4.0, 2.2, 3.6, 0.3, 0.08), []);
  const cyberGeo = useMemo(() => createRoundedBoxGeometry(5.0, 4.8, 4.4, 0.25, 0.08), []);
  const validatorGeo = useMemo(() => createRoundedBoxGeometry(4.6, 3.5, 4.0, 0.4, 0.09), []);
  const mahaGeo = useMemo(() => createRoundedBoxGeometry(4.8, 3.2, 4.2, 0.45, 0.09), []);
  const arenaGeo = useMemo(() => createRoundedBoxGeometry(6.4, 2.9, 4.8, 0.45, 0.1), []);

  const neuralRingRef = useRef<THREE.Group>(null);
  const robotArmRef = useRef<THREE.Group>(null);
  const cctvRef = useRef<THREE.Mesh>(null);
  const bulbGlowRef = useRef<THREE.Mesh>(null);
  const mahaRingRef = useRef<THREE.Mesh>(null);
  const kineticSculptureRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (neuralRingRef.current) {
      neuralRingRef.current.rotation.y = t * 0.7;
      neuralRingRef.current.position.y = 4.9 + Math.sin(t * 1.8) * 0.14;
    }
    if (robotArmRef.current) {
      robotArmRef.current.rotation.y = Math.sin(t * 1.2) * 0.7;
    }
    if (cctvRef.current) {
      cctvRef.current.rotation.y = Math.sin(t * 1.1) * 0.65;
    }
    if (bulbGlowRef.current) {
      const mat = bulbGlowRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.9 + Math.sin(t * 2.5) * 0.3;
    }
    if (mahaRingRef.current) {
      mahaRingRef.current.rotation.z = t * 0.6;
      mahaRingRef.current.rotation.x = 0.55 + Math.sin(t * 0.8) * 0.15;
    }
    if (kineticSculptureRef.current) {
      kineticSculptureRef.current.rotation.y = t * 0.5;
    }
  });

  return (
    <group>
      {/* Tech City Station aligned to u = 0.505 */}
      <RailwayStation u={0.505} label="TECH CITY" accentColor="#93C5FD" sideOffset={-2.65} />

      {/* BUILDING 01 — AI RESEARCH LABORATORY (AI Financial Advisor & YOLOv8) */}
      <InteractiveBuildingWrapper id="building-ai-lab" position={[24, 0, -11]} ringRadius={4.0}>
        <group>
          <mesh geometry={aiLabGeo} position={[0, 0.18, 0]} castShadow receiveShadow material={SHARED_MATERIALS.softWhiteWall} />
          <mesh position={[0, 2.1, 2.24]}>
            <boxGeometry args={[4.1, 2.4, 0.12]} />
            <meshPhysicalMaterial color={PALETTE.glassCyan} transparent opacity={0.78} roughness={0.12} />
          </mesh>
          {/* Glowing Server Racks visible inside lab */}
          {[-1.2, 0, 1.2].map((x, idx) => (
            <mesh key={idx} position={[x, 1.6, 1.3]}>
              <boxGeometry args={[0.6, 1.8, 0.5]} />
              <meshStandardMaterial color="#1E293B" emissive="#477CF6" emissiveIntensity={0.4} />
            </mesh>
          ))}
          {/* Miniature Robotic Arm on Roof Terrace */}
          <group ref={robotArmRef} position={[-1.4, 4.05, 0.6]}>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.25, 0.3, 0.4, 10]} />
              <meshStandardMaterial color={PALETTE.charcoal} />
            </mesh>
            <mesh position={[0.2, 0.65, 0]} rotation={[0, 0, -0.45]}>
              <boxGeometry args={[0.14, 0.85, 0.14]} />
              <meshStandardMaterial color={PALETTE.terracotta} />
            </mesh>
          </group>
          {/* Animated Neural Network Sculpture */}
          <group ref={neuralRingRef} position={[0.8, 4.9, 0]}>
            <mesh>
              <octahedronGeometry args={[0.55, 0]} />
              <meshStandardMaterial color={PALETTE.primaryBlue} emissive={PALETTE.primaryBlue} emissiveIntensity={0.65} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[0.95, 0.05, 8, 28]} />
              <meshStandardMaterial color={PALETTE.pastelYellow} emissive={PALETTE.pastelYellow} emissiveIntensity={0.5} />
            </mesh>
          </group>
        </group>
      </InteractiveBuildingWrapper>

      {/* BUILDING 02 — STARTUP TOWER (StartupsCult) */}
      <InteractiveBuildingWrapper id="building-startup-tower" position={[20, 0, -24]} ringRadius={4.2}>
        <group>
          <mesh geometry={startupBaseGeo} position={[0, 0.18, 0]} castShadow receiveShadow material={SHARED_MATERIALS.creamWall} />
          <mesh geometry={startupTopGeo} position={[0, 6.2, 0]} castShadow receiveShadow material={SHARED_MATERIALS.softWhiteWall} />
          {/* Curtain Glass Facades */}
          <WindowGrid rows={4} cols={4} width={4.2} height={4.8} position={[0, 3.4, 2.42]} tint="#DBEAFE" lit={lighting === 'night'} />
          <WindowGrid rows={2} cols={3} width={3.1} height={1.6} position={[0, 7.3, 1.82]} tint="#FEF08A" lit={lighting === 'night'} />
          {/* Digital Signage Badge */}
          <mesh position={[0, 6.3, 2.45]} castShadow>
            <boxGeometry args={[2.5, 0.52, 0.14]} />
            <meshStandardMaterial color={PALETTE.primaryBlue} emissive={PALETTE.primaryBlue} emissiveIntensity={0.55} />
          </mesh>
          {/* Rooftop Co-working Terrace Umbrellas */}
          {[-0.9, 0.9].map((x, idx) => (
            <group key={idx} position={[x, 8.45, 0]}>
              <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.9, 6]} />
                <meshStandardMaterial color={PALETTE.charcoal} />
              </mesh>
              <mesh position={[0, 0.85, 0]}>
                <coneGeometry args={[0.62, 0.28, 8]} />
                <meshStandardMaterial color={idx === 0 ? PALETTE.terracotta : PALETTE.primaryBlue} />
              </mesh>
            </group>
          ))}
        </group>
      </InteractiveBuildingWrapper>

      {/* BUILDING 03 — CYBERSECURITY HEADQUARTERS (SecureMailScope) */}
      <InteractiveBuildingWrapper id="building-cyber-hq" position={[31, 0, -21]} ringRadius={4.0}>
        <group>
          <mesh geometry={cyberGeo} position={[0, 0.18, 0]} castShadow receiveShadow material={SHARED_MATERIALS.deepNavy} />
          {/* Glowing Blue Security Accent Ribs */}
          {[-1.8, 1.8].map((x, idx) => (
            <mesh key={idx} position={[x, 2.6, 2.24]}>
              <boxGeometry args={[0.18, 4.2, 0.1]} />
              <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.85} />
            </mesh>
          ))}
          <WindowGrid rows={3} cols={3} width={3.0} height={3.2} position={[0, 2.7, 2.23]} tint="#7DD3FC" lit />
          {/* Shield Emblem on Roof Front */}
          <mesh position={[0, 5.4, 1.4]} castShadow>
            <cylinderGeometry args={[0.65, 0.4, 0.22, 6]} />
            <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.9} />
          </mesh>
          {/* Panning Security CCTV Camera */}
          <mesh ref={cctvRef} position={[2.2, 4.6, 2.2]} castShadow>
            <boxGeometry args={[0.28, 0.22, 0.52]} />
            <meshStandardMaterial color="#E2E8F0" />
          </mesh>
          <SolarPanelArray position={[-0.6, 5.0, -0.4]} />
        </group>
      </InteractiveBuildingWrapper>

      {/* BUILDING 04 — AI IDEA VALIDATOR STUDIO */}
      <InteractiveBuildingWrapper id="building-validator" position={[10, 0, -24]} ringRadius={3.7}>
        <group>
          <mesh geometry={validatorGeo} position={[0, 0.18, 0]} castShadow receiveShadow material={SHARED_MATERIALS.pastelYellow} />
          <WindowGrid rows={2} cols={3} width={3.5} height={2.3} position={[0, 2.0, 2.03]} lit={lighting === 'night'} />
          {/* Iconic Lightbulb Rooftop Installation */}
          <group position={[0, 3.7, 0]}>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.42, 0.48, 0.6, 12]} />
              <meshStandardMaterial color={PALETTE.darkSteel} metalness={0.6} />
            </mesh>
            <mesh ref={bulbGlowRef} position={[0, 1.25, 0]} castShadow>
              <sphereGeometry args={[0.85, 20, 20]} />
              <meshStandardMaterial
                color="#FEF08A"
                emissive="#FACC15"
                emissiveIntensity={0.95}
                roughness={0.2}
              />
            </mesh>
          </group>
        </group>
      </InteractiveBuildingWrapper>

      {/* BUILDING 05 — MAHAAI INNOVATION CENTRE */}
      <InteractiveBuildingWrapper id="building-mahaai" position={[13, 0, -11]} ringRadius={3.8}>
        <group>
          <mesh geometry={mahaGeo} position={[0, 0.18, 0]} castShadow receiveShadow material={SHARED_MATERIALS.softWhiteWall} />
          <WindowGrid rows={2} cols={3} width={3.6} height={2.1} position={[0, 1.85, 2.13]} tint="#A5F3FC" lit />
          {/* Futuristic Glass Dome & Orbital Ring */}
          <mesh position={[0, 3.45, 0]}>
            <sphereGeometry args={[1.35, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshPhysicalMaterial color="#67E8F9" transparent opacity={0.82} roughness={0.12} />
          </mesh>
          <mesh ref={mahaRingRef} position={[0, 4.15, 0]}>
            <torusGeometry args={[1.75, 0.08, 8, 32]} />
            <meshStandardMaterial color={PALETTE.primaryBlue} emissive={PALETTE.primaryBlue} emissiveIntensity={0.55} />
          </mesh>
        </group>
      </InteractiveBuildingWrapper>

      {/* BUILDING 06 — HACKATHON ARENA (Smart India Hackathon) */}
      <InteractiveBuildingWrapper id="building-hackathon" position={[34, 0, -10]} ringRadius={4.4}>
        <group>
          <mesh geometry={arenaGeo} position={[0, 0.18, 0]} castShadow receiveShadow material={SHARED_MATERIALS.creamWall} />
          {/* Sweeping Exhibition Roof Canopy */}
          <mesh position={[0, 3.35, 0]} castShadow>
            <cylinderGeometry args={[3.4, 3.8, 0.45, 6]} />
            <meshStandardMaterial color={PALETTE.forestGreen} roughness={0.7} />
          </mesh>
          {/* Stage Screen */}
          <mesh position={[0, 1.8, 2.44]}>
            <boxGeometry args={[3.6, 1.5, 0.12]} />
            <meshStandardMaterial color="#0F172A" emissive="#477CF6" emissiveIntensity={0.65} />
          </mesh>
          {/* Kinetic Innovation Sculpture */}
          <group ref={kineticSculptureRef} position={[0, 4.35, 0]}>
            <mesh>
              <icosahedronGeometry args={[0.68, 0]} />
              <meshStandardMaterial color={PALETTE.terracotta} metalness={0.35} roughness={0.35} />
            </mesh>
          </group>
        </group>
      </InteractiveBuildingWrapper>

      {/* Tech City Plaza Trees & Lamps */}
      <StylizedTree position={[6.5, 0.2, -17]} variant="layered" scale={0.95} phase={0.7} />
      <StylizedTree position={[37, 0.2, -23]} variant="round" scale={1.0} phase={1.5} />
      <StreetLamp position={[16, 0.2, -15]} rotationY={0} />
      <StreetLamp position={[27, 0.2, -15]} rotationY={Math.PI} />
    </group>
  );
}
