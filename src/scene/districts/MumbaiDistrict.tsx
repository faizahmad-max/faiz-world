import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createRoundedBoxGeometry, PALETTE, SHARED_MATERIALS } from '../materials';
import {
  CoconutPalm,
  InteractiveBuildingWrapper,
  RailwayStation,
  StreetLamp,
  WindowGrid,
} from '../components/BuildingHelpers';
import { useWorldStore } from '../../store/useWorldStore';
import { soundEngine } from '../../audio/soundEngine';

export function MumbaiDistrict() {
  const lighting = useWorldStore((s) => s.lighting);
  const dishSpinAt = useWorldStore((s) => s.worldTriggers.dishSpinAt);
  const boatBoostAt = useWorldStore((s) => s.worldTriggers.boatBoostAt);
  const triggerWorldEntity = useWorldStore((s) => s.triggerWorldEntity);
  const discoverSecret = useWorldStore((s) => s.discoverSecret);

  const officeBaseGeo = useMemo(() => createRoundedBoxGeometry(5.6, 7.6, 4.8, 0.35, 0.1), []);
  const officeUpperGeo = useMemo(() => createRoundedBoxGeometry(4.2, 2.8, 3.8, 0.3, 0.08), []);
  const towerGeo = useMemo(() => createRoundedBoxGeometry(4.6, 6.2, 4.4, 0.35, 0.1), []);
  const skylineGeoA = useMemo(() => createRoundedBoxGeometry(4.0, 6.5, 3.8, 0.3, 0.09), []);
  const skylineGeoB = useMemo(() => createRoundedBoxGeometry(3.6, 5.2, 3.6, 0.3, 0.09), []);

  const dishRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const boat1Ref = useRef<THREE.Group>(null);
  const boat2Ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const now = Date.now();

    if (dishRef.current) {
      const fastSpin = now - dishSpinAt < 3500;
      dishRef.current.rotation.y += fastSpin ? 0.09 : 0.012;
    }

    if (beaconRef.current) {
      const mat = beaconRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.8 + Math.sin(t * 3.5) * 0.6;
    }

    if (boat1Ref.current) {
      const boosted = now - boatBoostAt < 4500;
      const speed = boosted ? 1.4 : 0.35;
      boat1Ref.current.position.x = 34 + Math.sin(t * speed) * (boosted ? 8.5 : 3.2);
      boat1Ref.current.position.y = -1.75 + Math.sin(t * 2.1) * 0.09;
      boat1Ref.current.rotation.z = Math.sin(t * 1.6) * 0.04;
    }

    if (boat2Ref.current) {
      boat2Ref.current.position.x = 18 + Math.cos(t * 0.28) * 3.0;
      boat2Ref.current.position.y = -1.75 + Math.cos(t * 1.9) * 0.08;
    }
  });

  return (
    <group>
      {/* Mumbai Terminus Station aligned to u = 0.725 */}
      <RailwayStation u={0.725} label="MUMBAI" accentColor={PALETTE.pastelYellow} />

      {/* INTERACTIVE LOCATION — FUTURE OFFICE (Skyscraper + Helipad) */}
      <InteractiveBuildingWrapper id="future-office" position={[28, 0, 18]} ringRadius={4.3}>
        <group>
          <mesh geometry={officeBaseGeo} position={[0, 0.2, 0]} castShadow receiveShadow material={SHARED_MATERIALS.softWhiteWall} />
          <mesh geometry={officeUpperGeo} position={[0, 7.6, 0]} castShadow receiveShadow material={SHARED_MATERIALS.creamWall} />
          <WindowGrid rows={5} cols={4} width={4.4} height={6.0} position={[0, 4.1, 2.42]} tint="#DBEAFE" lit={lighting === 'night'} />
          <WindowGrid rows={2} cols={3} width={3.2} height={1.9} position={[0, 9.0, 1.92]} tint="#FEF08A" lit={lighting === 'night'} />
          {/* Rooftop Helipad ("H") */}
          <group position={[0, 10.45, 0]}>
            <mesh>
              <cylinderGeometry args={[1.45, 1.5, 0.14, 24]} />
              <meshStandardMaterial color={PALETTE.charcoal} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.1, 1.24, 24]} />
              <meshBasicMaterial color={PALETTE.pastelYellow} />
            </mesh>
            {/* H letter */}
            <mesh position={[-0.35, 0.08, 0]}>
              <boxGeometry args={[0.16, 0.03, 0.9]} />
              <meshBasicMaterial color={PALETTE.pastelYellow} />
            </mesh>
            <mesh position={[0.35, 0.08, 0]}>
              <boxGeometry args={[0.16, 0.03, 0.9]} />
              <meshBasicMaterial color={PALETTE.pastelYellow} />
            </mesh>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[0.7, 0.03, 0.16]} />
              <meshBasicMaterial color={PALETTE.pastelYellow} />
            </mesh>
          </group>
        </group>
      </InteractiveBuildingWrapper>

      {/* INTERACTIVE LOCATION — CONTACT TOWER (Animated Antenna + Satellite Dish) */}
      <InteractiveBuildingWrapper id="contact-tower" position={[39, 0, 22]} ringRadius={4.0}>
        <group>
          <mesh geometry={towerGeo} position={[0, 0.2, 0]} castShadow receiveShadow material={SHARED_MATERIALS.deepNavy} />
          <WindowGrid rows={4} cols={3} width={3.3} height={4.6} position={[0, 3.4, 2.22]} tint="#93C5FD" lit />
          {/* Communication Mast */}
          <mesh position={[0, 8.1, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.22, 3.8, 10]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Glowing Top Beacon */}
          <mesh ref={beaconRef} position={[0, 10.1, 0]}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshStandardMaterial color="#60A5FA" emissive="#477CF6" emissiveIntensity={1.2} />
          </mesh>

          {/* Interactive Rotating Satellite Dish */}
          <group
            ref={dishRef}
            position={[1.2, 6.7, 0.9]}
            onClick={(e) => {
              e.stopPropagation();
              triggerWorldEntity('dishSpinAt');
              discoverSecret('dish-rotate');
              soundEngine.playSecretFound();
            }}
          >
            <mesh rotation={[0.6, 0, 0]} castShadow>
              <cylinderGeometry args={[0.75, 0.12, 0.35, 16]} />
              <meshStandardMaterial color="#F8FAFC" metalness={0.35} roughness={0.4} />
            </mesh>
          </group>
        </group>
      </InteractiveBuildingWrapper>

      {/* Additional Mumbai Skyline Towers for Silhouette Richness */}
      <group position={[18, 0, 14]}>
        <mesh geometry={skylineGeoA} position={[0, 0.2, 0]} castShadow receiveShadow material={SHARED_MATERIALS.terracotta} />
        <WindowGrid rows={4} cols={3} width={2.8} height={4.8} position={[0, 3.4, 1.92]} lit={lighting === 'night'} />
      </group>
      <group position={[43, 0, 13]}>
        <mesh geometry={skylineGeoB} position={[0, 0.2, 0]} castShadow receiveShadow material={SHARED_MATERIALS.creamWall} />
        <WindowGrid rows={3} cols={3} width={2.6} height={3.8} position={[0, 2.8, 1.82]} lit={lighting === 'night'} />
      </group>

      {/* Bandra-Worli Inspired Miniature Cable-Stayed Harbour Bridge */}
      <group position={[45, -1.6, 36]} rotation={[0, -0.35, 0]}>
        {/* Bridge Deck */}
        <mesh position={[0, 1.8, 0]} castShadow>
          <boxGeometry args={[22, 0.45, 2.4]} />
          <meshStandardMaterial color={PALETTE.pavement} roughness={0.8} />
        </mesh>
        {/* Twin Cable Pylons */}
        {[-3.8, 3.8].map((x, idx) => (
          <group key={idx} position={[x, 4.2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.55, 5.4, 1.2]} />
              <meshStandardMaterial color={PALETTE.softWhite} />
            </mesh>
            {/* Stay Cables */}
            {[-2.2, -1.1, 1.1, 2.2].map((off, cIdx) => (
              <mesh
                key={cIdx}
                position={[off * 1.1, -0.6, 0]}
                rotation={[0, 0, off > 0 ? 0.65 : -0.65]}
              >
                <cylinderGeometry args={[0.025, 0.025, 4.1, 4]} />
                <meshStandardMaterial color="#E2E8F0" />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Coastal Promenade Benches & Palm Trees */}
      {[14, 22, 30, 38].map((x, idx) => (
        <group key={idx} position={[x, 0.35, 27.6]}>
          <mesh castShadow>
            <boxGeometry args={[1.35, 0.2, 0.5]} />
            <meshStandardMaterial color={PALETTE.woodWarm} />
          </mesh>
        </group>
      ))}
      <CoconutPalm position={[11, 0.2, 26]} scale={1.0} phase={0.9} />
      <CoconutPalm position={[25, 0.2, 26.2]} scale={0.95} phase={2.2} />
      <CoconutPalm position={[41, 0.2, 26]} scale={1.05} phase={3.1} />
      <StreetLamp position={[18, 0.25, 27.5]} rotationY={-Math.PI / 2} />
      <StreetLamp position={[34, 0.25, 27.5]} rotationY={-Math.PI / 2} />

      {/* Interactive Harbour Boats — Click to sail! */}
      <group
        ref={boat1Ref}
        position={[34, -1.75, 41]}
        onClick={(e) => {
          e.stopPropagation();
          triggerWorldEntity('boatBoostAt');
          discoverSecret('boat-sail');
          soundEngine.playSecretFound();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[2.6, 0.55, 1.0]} />
          <meshStandardMaterial color={PALETTE.softWhite} />
        </mesh>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.2, 0.45, 0.72]} />
          <meshStandardMaterial color={PALETTE.primaryBlue} />
        </mesh>
        <mesh position={[-0.2, 1.35, 0]}>
          <coneGeometry args={[0.7, 1.2, 3]} />
          <meshStandardMaterial color={PALETTE.pastelYellow} />
        </mesh>
      </group>

      <group
        ref={boat2Ref}
        position={[18, -1.75, 43]}
        onClick={(e) => {
          e.stopPropagation();
          triggerWorldEntity('boatBoostAt');
          discoverSecret('boat-sail');
          soundEngine.playSecretFound();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[2.0, 0.45, 0.85]} />
          <meshStandardMaterial color={PALETTE.terracotta} />
        </mesh>
        <mesh position={[0, 0.6, 0]} castShadow>
          <boxGeometry args={[0.85, 0.38, 0.6]} />
          <meshStandardMaterial color={PALETTE.warmCream} />
        </mesh>
      </group>
    </group>
  );
}
