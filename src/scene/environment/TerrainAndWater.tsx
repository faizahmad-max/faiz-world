import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createRoundedBoxGeometry, PALETTE, SHARED_MATERIALS } from '../materials';
import { RAILWAY_CURVE } from '../train/railwaySpline';
import { useWorldStore } from '../../store/useWorldStore';

export function TerrainAndWater() {
  const lighting = useWorldStore((s) => s.lighting);
  const lowPower = useWorldStore((s) => s.lowPowerMode);
  const waterRef = useRef<THREE.Mesh>(null);
  const rippleGroupRef = useRef<THREE.Group>(null);

  // Handcrafted floating island plinth & grassy terrain
  const islandTopGeo = useMemo(() => createRoundedBoxGeometry(108, 2.2, 74, 8, 0.45), []);
  const islandCliffGeo = useMemo(() => createRoundedBoxGeometry(105, 5.2, 71, 7.5, 0.35), []);
  const islandUnderGeo = useMemo(() => createRoundedBoxGeometry(96, 3.2, 62, 7, 0.4), []);
  const plazaTechGeo = useMemo(() => createRoundedBoxGeometry(36, 0.36, 26, 2.5, 0.12), []);
  const campusPlazaGeo = useMemo(() => createRoundedBoxGeometry(28, 0.28, 20, 2.0, 0.1), []);
  const boisarParkGeo = useMemo(() => createRoundedBoxGeometry(14, 0.2, 11, 1.5, 0.08), []);

  // Continuous railway ballast tube & twin steel rails derived from RAILWAY_CURVE
  const { railGeoLeft, railGeoRight, ballastGeo, wireGeo, sleepers, mastPositions } = useMemo(() => {
    const sampleCount = 260;
    const leftPts: THREE.Vector3[] = [];
    const rightPts: THREE.Vector3[] = [];
    const wirePts: THREE.Vector3[] = [];
    const sleeperList: { pos: THREE.Vector3; yaw: number }[] = [];
    const masts: { pos: THREE.Vector3; yaw: number }[] = [];

    const up = new THREE.Vector3(0, 1, 0);
    const gauge = 0.48;

    for (let i = 0; i < sampleCount; i++) {
      const u = i / sampleCount;
      const pt = RAILWAY_CURVE.getPointAt(u);
      const tan = RAILWAY_CURVE.getTangentAt(u).normalize();
      const side = new THREE.Vector3().crossVectors(up, tan).normalize();

      leftPts.push(pt.clone().addScaledVector(side, gauge).setY(pt.y + 0.12));
      rightPts.push(pt.clone().addScaledVector(side, -gauge).setY(pt.y + 0.12));
      wirePts.push(pt.clone().setY(pt.y + 2.45));

      if (i % 2 === 0) {
        sleeperList.push({
          pos: pt.clone().setY(pt.y + 0.04),
          yaw: Math.atan2(tan.x, tan.z),
        });
      }
      if (i % 14 === 0) {
        masts.push({
          pos: pt.clone().addScaledVector(side, 1.15).setY(pt.y),
          yaw: Math.atan2(tan.x, tan.z),
        });
      }
    }

    const lCurve = new THREE.CatmullRomCurve3(leftPts, true);
    const rCurve = new THREE.CatmullRomCurve3(rightPts, true);
    const wCurve = new THREE.CatmullRomCurve3(wirePts, true);

    return {
      railGeoLeft: new THREE.TubeGeometry(lCurve, 240, 0.045, 6, true),
      railGeoRight: new THREE.TubeGeometry(rCurve, 240, 0.045, 6, true),
      ballastGeo: new THREE.TubeGeometry(RAILWAY_CURVE, 220, 0.88, 6, true),
      wireGeo: new THREE.TubeGeometry(wCurve, 180, 0.018, 4, true),
      sleepers: sleeperList,
      mastPositions: masts,
    };
  }, []);

  // Instanced sleepers for high FPS
  const sleeperMeshRef = useRef<THREE.InstancedMesh>(null);
  useMemo(() => {
    // populated in effect-like ref update on mount? Let's use layout via ref callback or useFrame first tick
  }, []);

  const sleepersInitialized = useRef(false);
  useFrame((state) => {
    if (!sleepersInitialized.current && sleeperMeshRef.current) {
      const dummy = new THREE.Object3D();
      sleepers.forEach((s, i) => {
        dummy.position.copy(s.pos);
        dummy.rotation.set(0, s.yaw, 0);
        dummy.updateMatrix();
        sleeperMeshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      sleeperMeshRef.current.instanceMatrix.needsUpdate = true;
      sleepersInitialized.current = true;
    }

    const t = state.clock.elapsedTime;
    if (waterRef.current) {
      waterRef.current.position.y = -2.1 + Math.sin(t * 0.9) * 0.08;
    }
    if (rippleGroupRef.current) {
      rippleGroupRef.current.children.forEach((ring, idx) => {
        const phase = (t * 0.35 + idx * 0.33) % 1;
        const scale = 1 + phase * 0.55;
        ring.scale.set(scale, 1, scale);
        const mat = (ring as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - phase) * 0.25;
      });
    }
  });

  const waterColor =
    lighting === 'night' ? '#234E6B' : lighting === 'sunset' ? '#5E9BB5' : PALETTE.oceanBlue;

  return (
    <group>
      {/* Surrounding Ocean Plane */}
      <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.1, 0]} receiveShadow>
        <circleGeometry args={[480, lowPower ? 40 : 64]} />
        <meshPhysicalMaterial
          color={waterColor}
          roughness={0.18}
          metalness={0.12}
          clearcoat={0.7}
          clearcoatRoughness={0.22}
          reflectivity={0.85}
        />
      </mesh>

      {/* Coastal Water Ripples around Mumbai Harbour & Island */}
      <group ref={rippleGroupRef} position={[42, -1.95, 22]}>
        {[0, 1, 2].map((idx) => (
          <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[8 + idx * 2.4, 8.25 + idx * 2.4, 40]} />
            <meshBasicMaterial color="#FFFDF5" transparent opacity={0.2} />
          </mesh>
        ))}
      </group>

      {/* Floating Island Diorama Base (Layered Earth + Cream Rim + Grass) */}
      <mesh geometry={islandUnderGeo} position={[0, -7.2, 0]}>
        <meshStandardMaterial color="#C87551" roughness={0.92} />
      </mesh>
      <mesh geometry={islandCliffGeo} position={[0, -5.4, 0]} receiveShadow>
        <meshStandardMaterial color={PALETTE.warmCream} roughness={0.88} />
      </mesh>
      <mesh geometry={islandTopGeo} position={[0, -2.18, 0]} receiveShadow>
        <meshStandardMaterial color={PALETTE.grassGreen} roughness={0.92} />
      </mesh>

      {/* Sandy Beach Shoreline along Mumbai Waterfront (South-East) */}
      <mesh position={[33, -0.35, 31]} rotation={[-0.08, 0.08, 0]} receiveShadow>
        <boxGeometry args={[36, 0.8, 7.5]} />
        <meshStandardMaterial color={PALETTE.sandLight} roughness={0.95} />
      </mesh>

      {/* District Ground Pads */}
      {/* Boisar Park */}
      <mesh geometry={boisarParkGeo} position={[-42, 0.02, 8]} receiveShadow>
        <meshStandardMaterial color="#83B577" roughness={0.9} />
      </mesh>
      {/* Campus Ground Plaza */}
      <mesh geometry={campusPlazaGeo} position={[-23, 0.03, -20]} receiveShadow material={SHARED_MATERIALS.pavement} />
      {/* Tech City Urban Stone Plaza */}
      <mesh geometry={plazaTechGeo} position={[22, 0.05, -17]} receiveShadow material={SHARED_MATERIALS.pavement} />
      {/* Mumbai Coastal Promenade */}
      <mesh position={[28, 0.14, 26.5]} receiveShadow material={SHARED_MATERIALS.pavement}>
        <boxGeometry args={[42, 0.28, 4.4]} />
      </mesh>

      {/* Main City Road Network + Lane Markings + Pedestrian Crossings */}
      <RoadNetwork />

      {/* Railway Ballast, Instanced Sleepers, Twin Steel Rails & Overhead Catenary */}
      <mesh geometry={ballastGeo} position={[0, -0.25, 0]} scale={[1, 0.25, 1]} receiveShadow>
        <meshStandardMaterial color="#676D73" roughness={0.95} />
      </mesh>

      <instancedMesh
        ref={sleeperMeshRef}
        args={[undefined, undefined, sleepers.length]}
        receiveShadow
      >
        <boxGeometry args={[1.38, 0.08, 0.22]} />
        <meshStandardMaterial color="#6A4D38" roughness={0.9} />
      </instancedMesh>

      <mesh geometry={railGeoLeft} castShadow>
        <meshStandardMaterial color="#B9C3CC" metalness={0.78} roughness={0.32} />
      </mesh>
      <mesh geometry={railGeoRight} castShadow>
        <meshStandardMaterial color="#B9C3CC" metalness={0.78} roughness={0.32} />
      </mesh>

      {/* Overhead Electric Catenary Wire + Masts */}
      <mesh geometry={wireGeo}>
        <meshStandardMaterial color="#3B4856" metalness={0.7} roughness={0.4} />
      </mesh>
      {mastPositions.map((m, idx) => (
        <group key={idx} position={m.pos} rotation={[0, m.yaw, 0]}>
          <mesh position={[0, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.06, 2.7, 6]} />
            <meshStandardMaterial color="#586573" metalness={0.65} roughness={0.4} />
          </mesh>
          <mesh position={[-0.58, 2.45, 0]}>
            <boxGeometry args={[1.25, 0.05, 0.05]} />
            <meshStandardMaterial color="#586573" metalness={0.65} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function RoadNetwork() {
  const roads: { pos: [number, number, number]; size: [number, number]; rotY?: number }[] = [
    // East-West Avenue connecting Boisar -> Tech City -> Mumbai
    { pos: [0, 0.06, 2], size: [86, 4.2] },
    // North-South Avenue West (Boisar <-> Campus)
    { pos: [-37, 0.06, -3], size: [4.0, 50] },
    // North-South Avenue East (Tech City <-> Mumbai)
    { pos: [24, 0.06, -2], size: [4.2, 54] },
    // Mumbai Coastal Road
    { pos: [24, 0.07, 22], size: [44, 4.2] },
    // Campus Ring Road
    { pos: [-22, 0.06, -27], size: [34, 3.8] },
  ];

  return (
    <group>
      {roads.map((r, idx) => (
        <group key={idx} position={r.pos} rotation={[0, r.rotY ?? 0, 0]}>
          {/* Asphalt */}
          <mesh receiveShadow>
            <boxGeometry args={[r.size[0], 0.12, r.size[1]]} />
            <meshStandardMaterial color={PALETTE.roadGrey} roughness={0.92} />
          </mesh>
          {/* Dashed center lines */}
          {Array.from({ length: Math.floor(Math.max(r.size[0], r.size[1]) / 4) }).map((_, dIdx) => {
            const horizontal = r.size[0] >= r.size[1];
            const span = Math.max(r.size[0], r.size[1]);
            const offset = -span / 2 + 2.2 + dIdx * 4;
            return (
              <mesh
                key={dIdx}
                position={horizontal ? [offset, 0.07, 0] : [0, 0.07, offset]}
              >
                <boxGeometry args={horizontal ? [1.6, 0.02, 0.16] : [0.16, 0.02, 1.6]} />
                <meshStandardMaterial color="#FFFDF5" roughness={0.7} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Pedestrian Zebra Crossings */}
      {[
        [-33, 0.08, 2],
        [18, 0.08, 2],
        [24, 0.08, 18],
        [-22, 0.08, -11],
      ].map((pos, idx) => (
        <group key={idx} position={pos as [number, number, number]}>
          {[-1.2, -0.4, 0.4, 1.2].map((zOff, sIdx) => (
            <mesh key={sIdx} position={[0, 0.06, zOff]}>
              <boxGeometry args={[1.6, 0.02, 0.35]} />
              <meshStandardMaterial color="#FFFDF5" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
