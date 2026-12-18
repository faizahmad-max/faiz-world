import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createRoundedBoxGeometry, PALETTE, SHARED_MATERIALS } from '../materials';
import {
  CoconutPalm,
  InteractiveBuildingWrapper,
  RailwayStation,
  RooftopTankAndAC,
  StreetLamp,
  StylizedTree,
  WindowGrid,
} from '../components/BuildingHelpers';
import { useWorldStore } from '../../store/useWorldStore';
import { soundEngine } from '../../audio/soundEngine';

export function BoisarDistrict() {
  const homeLightsOn = useWorldStore((s) => s.avatar.homeLightsOn);
  const selectedId = useWorldStore((s) => s.selectedLocationId);
  const lighting = useWorldStore((s) => s.lighting);
  const teaSteamAt = useWorldStore((s) => s.worldTriggers.teaSteamAt);
  const cricketShotAt = useWorldStore((s) => s.worldTriggers.cricketShotAt);
  const dogWagAt = useWorldStore((s) => s.worldTriggers.dogWagAt);
  const rickshawBoostAt = useWorldStore((s) => s.worldTriggers.rickshawBoostAt);
  const trainT = useWorldStore((s) => s.journey.trainT);
  const triggerWorldEntity = useWorldStore((s) => s.triggerWorldEntity);
  const discoverSecret = useWorldStore((s) => s.discoverSecret);

  const aptBodyGeo = useMemo(() => createRoundedBoxGeometry(5.8, 5.4, 4.8, 0.35, 0.1), []);
  const shopGeo = useMemo(() => createRoundedBoxGeometry(3.4, 2.3, 2.8, 0.2, 0.07), []);

  const steamRef = useRef<THREE.Group>(null);
  const batRef = useRef<THREE.Group>(null);
  const ballRef = useRef<THREE.Mesh>(null);
  const dogRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const rickshawRef = useRef<THREE.Group>(null);
  const barrierLeftRef = useRef<THREE.Mesh>(null);
  const barrierRightRef = useRef<THREE.Mesh>(null);

  const isHomeLit = homeLightsOn || selectedId === 'my-home' || lighting === 'night';

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const now = Date.now();

    // Tea stall steam puffs (intensifies when clicked!)
    if (steamRef.current) {
      const boosted = now - teaSteamAt < 3500;
      steamRef.current.children.forEach((puff, idx) => {
        const cycle = ((t * (boosted ? 1.8 : 0.7) + idx * 0.33) % 1);
        puff.position.y = 0.2 + cycle * (boosted ? 2.1 : 1.1);
        puff.position.x = Math.sin(t * 2 + idx) * 0.12;
        const sc = (boosted ? 1.45 : 0.85) * (0.6 + cycle * 0.9);
        puff.scale.setScalar(sc);
        const mat = (puff as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - cycle) * (boosted ? 0.65 : 0.35);
      });
    }

    // Cricket ground interactive sixer animation
    if (batRef.current && ballRef.current) {
      const elapsed = (now - cricketShotAt) / 1000;
      if (elapsed >= 0 && elapsed < 2.2) {
        const swing = Math.sin(Math.min(elapsed * 5, Math.PI));
        batRef.current.rotation.x = -swing * 1.3;
        const flight = Math.min(1, elapsed / 1.8);
        ballRef.current.position.set(
          -1.8 + flight * 6.5,
          0.35 + Math.sin(flight * Math.PI) * 3.8,
          Math.sin(flight * Math.PI) * 1.6
        );
      } else {
        batRef.current.rotation.x = THREE.MathUtils.lerp(batRef.current.rotation.x, 0, delta * 6);
        ballRef.current.position.set(-1.8, 0.18, 0);
      }
    }

    // Friendly street dog wandering + tail wagging
    if (dogRef.current && tailRef.current) {
      const wagBoost = now - dogWagAt < 3500;
      dogRef.current.position.x = -38 + Math.sin(t * 0.35) * 1.6;
      dogRef.current.rotation.y = Math.cos(t * 0.35) > 0 ? Math.PI / 2 : -Math.PI / 2;
      tailRef.current.rotation.z = Math.sin(t * (wagBoost ? 22 : 8)) * (wagBoost ? 0.65 : 0.3);
    }

    // Parked interactive auto-rickshaw boost loop
    if (rickshawRef.current) {
      const boosted = now - rickshawBoostAt < 4000;
      if (boosted) {
        const phase = ((now - rickshawBoostAt) / 4000) * Math.PI * 2;
        rickshawRef.current.position.x = -32 + Math.sin(phase) * 4.5;
        rickshawRef.current.rotation.y = Math.cos(phase) >= 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        rickshawRef.current.position.x = THREE.MathUtils.lerp(rickshawRef.current.position.x, -32, delta * 3);
      }
    }

    // Level crossing barrier lowers when train approaches Boisar crossing (u ~ 0.08..0.18)
    const trainNearCrossing = trainT > 0.06 && trainT < 0.19;
    const targetRot = trainNearCrossing ? 0 : 1.35;
    if (barrierLeftRef.current) {
      barrierLeftRef.current.rotation.z = THREE.MathUtils.lerp(barrierLeftRef.current.rotation.z, targetRot, delta * 5);
    }
    if (barrierRightRef.current) {
      barrierRightRef.current.rotation.z = THREE.MathUtils.lerp(barrierRightRef.current.rotation.z, -targetRot, delta * 5);
    }
  });

  return (
    <group>
      {/* Boisar Railway Station aligned cleanly to spline u = 0.055 */}
      <RailwayStation u={0.055} label="BOISAR" accentColor={PALETTE.pastelYellow} />

      {/* INTERACTIVE LOCATION — MY HOME (Modern Indian Apartment) */}
      <InteractiveBuildingWrapper id="my-home" position={[-40, 0, 20]} ringRadius={4.3}>
        <group>
          {/* Plinth */}
          <mesh position={[0, 0.2, 0]} receiveShadow castShadow material={SHARED_MATERIALS.pavement}>
            <boxGeometry args={[6.6, 0.4, 5.6]} />
          </mesh>
          {/* Main Building */}
          <mesh geometry={aptBodyGeo} position={[0, 0.4, 0]} castShadow receiveShadow material={SHARED_MATERIALS.creamWall} />
          {/* Terracotta Vertical Accent Strip */}
          <mesh position={[-1.9, 3.1, 2.42]} castShadow material={SHARED_MATERIALS.terracotta}>
            <boxGeometry args={[1.4, 5.2, 0.16]} />
          </mesh>
          {/* Balconies with Railings & Flower Pots */}
          {[2.2, 3.9].map((y, idx) => (
            <group key={idx} position={[1.1, y, 2.68]}>
              <mesh castShadow material={SHARED_MATERIALS.softWhiteWall}>
                <boxGeometry args={[2.5, 0.16, 0.72]} />
              </mesh>
              <mesh position={[0, 0.32, 0.32]}>
                <boxGeometry args={[2.45, 0.45, 0.06]} />
                <meshStandardMaterial color="#4A5664" metalness={0.4} roughness={0.5} />
              </mesh>
              {/* Tiny terracotta flower pots */}
              {[-0.8, 0.7].map((px, pIdx) => (
                <group key={pIdx} position={[px, 0.18, 0.15]}>
                  <mesh>
                    <cylinderGeometry args={[0.1, 0.08, 0.18, 8]} />
                    <meshStandardMaterial color={PALETTE.terracotta} />
                  </mesh>
                  <mesh position={[0, 0.14, 0]}>
                    <sphereGeometry args={[0.14, 8, 8]} />
                    <meshStandardMaterial color={PALETTE.forestGreen} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}

          {/* Windows (lit when My Home is clicked or at night) */}
          <WindowGrid rows={2} cols={3} width={4.6} height={3.6} position={[0.2, 3.3, 2.45]} lit={isHomeLit} />
          <WindowGrid rows={2} cols={2} width={3.4} height={3.4} position={[2.94, 3.3, 0]} rotationY={Math.PI / 2} lit={isHomeLit} />

          {/* Entrance Porch & Warm Light */}
          <mesh position={[-1.9, 1.45, 2.75]} castShadow material={SHARED_MATERIALS.terracotta}>
            <boxGeometry args={[1.65, 0.14, 0.9]} />
          </mesh>
          <mesh position={[-1.9, 0.95, 2.44]}>
            <boxGeometry args={[0.9, 1.1, 0.12]} />
            <meshStandardMaterial
              color={isHomeLit ? '#FFE599' : '#5D4037'}
              emissive={isHomeLit ? '#FFCC66' : '#000000'}
              emissiveIntensity={isHomeLit ? 1.1 : 0}
            />
          </mesh>

          {/* Rooftop Water Tank, AC & Solar Heater */}
          <RooftopTankAndAC position={[0, 5.8, 0]} />
        </group>
      </InteractiveBuildingWrapper>

      {/* Local Neighbourhood Shops & Kirana Row */}
      <group position={[-44, 0, 11]}>
        <mesh geometry={shopGeo} position={[0, 0, 0]} castShadow receiveShadow material={SHARED_MATERIALS.softWhiteWall} />
        <mesh position={[0, 1.55, 1.68]} rotation={[0.28, 0, 0]} castShadow>
          <boxGeometry args={[3.5, 0.12, 0.85]} />
          <meshStandardMaterial color={PALETTE.primaryBlue} roughness={0.7} />
        </mesh>
        <WindowGrid rows={1} cols={2} width={2.5} height={1.1} position={[0, 1.15, 1.43]} />
      </group>

      {/* Interactive Tea Stall ("Cutting Chai") — Click to release steam */}
      <group
        position={[-35, 0, 12.5]}
        onClick={(e) => {
          e.stopPropagation();
          triggerWorldEntity('teaSteamAt');
          discoverSecret('tea-steam');
          soundEngine.playSecretFound();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow material={SHARED_MATERIALS.wood}>
          <boxGeometry args={[2.1, 1.9, 1.7]} />
        </mesh>
        <mesh position={[0, 2.05, 0.1]} rotation={[0.14, 0, 0]} castShadow material={SHARED_MATERIALS.terracotta}>
          <boxGeometry args={[2.5, 0.14, 2.2]} />
        </mesh>
        {/* Kettle on stove */}
        <mesh position={[0.45, 1.05, 0.98]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.26, 10]} />
          <meshStandardMaterial color="#D1D5DB" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Animated Steam Puffs */}
        <group ref={steamRef} position={[0.45, 1.2, 0.98]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.14, 8, 8]} />
              <meshBasicMaterial color="#FFFDF5" transparent opacity={0.35} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Boisar Cricket Ground — Click to trigger miniature cricket shot! */}
      <group
        position={[-43, 0.08, -1.5]}
        onClick={(e) => {
          e.stopPropagation();
          triggerWorldEntity('cricketShotAt');
          discoverSecret('cricket-shot');
          soundEngine.playSecretFound();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        {/* Pitch */}
        <mesh receiveShadow>
          <cylinderGeometry args={[4.4, 4.4, 0.1, 28]} />
          <meshStandardMaterial color="#7EB06E" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[4.6, 0.04, 1.1]} />
          <meshStandardMaterial color="#E6D2A2" roughness={0.9} />
        </mesh>
        {/* Wooden Stumps */}
        {[-2.0, 2.0].map((x, idx) => (
          <group key={idx} position={[x, 0.24, 0]}>
            {[-0.1, 0, 0.1].map((z, sIdx) => (
              <mesh key={sIdx} position={[0, 0, z]}>
                <cylinderGeometry args={[0.02, 0.02, 0.36, 6]} />
                <meshStandardMaterial color={PALETTE.pastelYellow} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Miniature Batsman + Animated Bat */}
        <group position={[-1.75, 0.08, 0.18]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <capsuleGeometry args={[0.14, 0.35, 6, 8]} />
            <meshStandardMaterial color={PALETTE.softWhite} />
          </mesh>
          <mesh position={[0, 0.82, 0]} castShadow>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color={PALETTE.primaryBlue} />
          </mesh>
          <group ref={batRef} position={[0.18, 0.42, 0]}>
            <mesh position={[0, -0.22, 0]} castShadow>
              <boxGeometry args={[0.08, 0.42, 0.04]} />
              <meshStandardMaterial color="#C6955B" />
            </mesh>
          </group>
        </group>
        {/* Cricket Ball */}
        <mesh ref={ballRef} position={[-1.8, 0.18, 0]} castShadow>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial color="#DC2626" roughness={0.4} />
        </mesh>
      </group>

      {/* Railway Level Crossing Boom Barriers at Boisar Road (-29, 0, 2) */}
      <group position={[-29.5, 0.1, 2]}>
        <mesh position={[-1.6, 0.5, 2.2]} castShadow>
          <boxGeometry args={[0.25, 1.0, 0.25]} />
          <meshStandardMaterial color={PALETTE.pastelYellow} />
        </mesh>
        <mesh ref={barrierLeftRef} position={[-1.6, 0.9, 2.2]} rotation={[0, Math.PI / 2, 1.35]}>
          <boxGeometry args={[3.4, 0.09, 0.09]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>

        <mesh position={[1.6, 0.5, -2.2]} castShadow>
          <boxGeometry args={[0.25, 1.0, 0.25]} />
          <meshStandardMaterial color={PALETTE.pastelYellow} />
        </mesh>
        <mesh ref={barrierRightRef} position={[1.6, 0.9, -2.2]} rotation={[0, Math.PI / 2, -1.35]}>
          <boxGeometry args={[3.4, 0.09, 0.09]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
      </group>

      {/* Interactive Auto-Rickshaw in Boisar — Click to drive */}
      <group
        ref={rickshawRef}
        position={[-32, 0.12, 3.3]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          triggerWorldEntity('rickshawBoostAt');
          discoverSecret('auto-rickshaw');
          soundEngine.playSecretFound();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.92, 0.55, 1.45]} />
          <meshStandardMaterial color={PALETTE.autoGreen} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.9, -0.05]} castShadow>
          <boxGeometry args={[0.88, 0.48, 1.32]} />
          <meshStandardMaterial color={PALETTE.pastelYellow} roughness={0.6} />
        </mesh>
        {/* 3 Wheels */}
        {[
          [0, 0.16, 0.55],
          [-0.4, 0.16, -0.45],
          [0.4, 0.16, -0.45],
        ].map((p, idx) => (
          <mesh key={idx} position={p as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.16, 0.12, 10]} />
            <meshStandardMaterial color={PALETTE.charcoal} />
          </mesh>
        ))}
      </group>

      {/* Friendly Wandering Street Dog — Click to wag tail */}
      <group
        ref={dogRef}
        position={[-38, 0.1, 14.5]}
        onClick={(e) => {
          e.stopPropagation();
          triggerWorldEntity('dogWagAt');
          discoverSecret('dog-wag');
          soundEngine.playSecretFound();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.28, 0.24, 0.52]} />
          <meshStandardMaterial color="#D99B5E" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.4, 0.26]} castShadow>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#D99B5E" roughness={0.85} />
        </mesh>
        <mesh ref={tailRef} position={[0, 0.36, -0.28]} rotation={[0.5, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.24, 6]} />
          <meshStandardMaterial color="#C08245" />
        </mesh>
      </group>

      {/* Coconut Trees, Garden Benches & Streetlights */}
      <CoconutPalm position={[-45.5, 0, 22]} scale={1.1} phase={0.2} />
      <CoconutPalm position={[-35.5, 0, 24]} scale={0.95} phase={1.4} />
      <CoconutPalm position={[-46, 0, 15]} scale={1.05} phase={2.1} />
      <CoconutPalm position={[-38, 0, 6]} scale={0.9} phase={0.8} />
      <StylizedTree position={[-43, 0, 6]} variant="round" phase={0.5} />
      <StylizedTree position={[-35, 0, 17]} variant="layered" scale={0.85} phase={1.8} />

      <StreetLamp position={[-36, 0.1, 4.2]} rotationY={-Math.PI / 2} />
      <StreetLamp position={[-42, 0.1, 16]} rotationY={0} />
    </group>
  );
}
