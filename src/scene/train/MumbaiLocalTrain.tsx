import { useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getRailPoseAtU, RAILWAY_TOTAL_LENGTH, shortestSplineDelta, STATION_STOPS } from './railwaySpline';
import { PALETTE } from '../materials';
import { useWorldStore } from '../../store/useWorldStore';
import { soundEngine } from '../../audio/soundEngine';

const CARRIAGE_COUNT = 4;
const CARRIAGE_SPACING_WORLD = 3.55;
const CARRIAGE_SPACING_U = CARRIAGE_SPACING_WORLD / RAILWAY_TOTAL_LENGTH;

export function MumbaiLocalTrain() {
  const carriageRefs = useRef<(THREE.Group | null)[]>([]);
  const doorLeftRefs = useRef<(THREE.Mesh | null)[]>([]);
  const doorRightRefs = useRef<(THREE.Mesh | null)[]>([]);

  const uRef = useRef<number>(STATION_STOPS[0].u);
  const speedRef = useRef(0);
  const stationDwellRef = useRef(2.0);
  const lastSyncRef = useRef(0);

  const stage = useWorldStore((s) => s.stage);
  const lighting = useWorldStore((s) => s.lighting);
  const discoverSecret = useWorldStore((s) => s.discoverSecret);
  const triggerWorldEntity = useWorldStore((s) => s.triggerWorldEntity);
  const issueCameraCommand = useWorldStore((s) => s.issueCameraCommand);
  const updateJourneyRuntime = useWorldStore((s) => s.updateJourneyRuntime);

  const headlightActive = lighting === 'night' || lighting === 'sunset';

  const carriageConfigs = useMemo(
    () => [
      { isFrontCab: true, isRearCab: false, hasPantograph: false },
      { isFrontCab: false, isRearCab: false, hasPantograph: true },
      { isFrontCab: false, isRearCab: false, hasPantograph: false },
      { isFrontCab: false, isRearCab: true, hasPantograph: true },
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const store = useWorldStore.getState();
    const { journey, mode } = store;

    if (journey.active && mode === 'journey') {
      // Guided Journey Mode: smooth acceleration & braking to target station
      const targetStop = STATION_STOPS[journey.stationIndex];
      const deltaU = shortestSplineDelta(uRef.current, targetStop.u);

      if (journey.paused) {
        // Keep synced when scroll-nudged
        uRef.current = journey.trainT;
        speedRef.current = THREE.MathUtils.lerp(speedRef.current, 0, delta * 8);
      } else {
        const absDist = Math.abs(deltaU);
        if (absDist < 0.0025) {
          uRef.current = targetStop.u;
          speedRef.current = THREE.MathUtils.lerp(speedRef.current, 0, delta * 10);
          if (!journey.doorsOpen) {
            soundEngine.playStationBell();
            updateJourneyRuntime({
              trainT: uRef.current,
              speed: 0,
              doorsOpen: true,
              chapterOpen: true,
              boardingPhase: 'arrived',
            });
          }
        } else {
          // Always advance forward along the loop toward the selected stop if close or positive
          const dir = deltaU >= -0.02 ? 1 : -1;
          const maxSpeed = 0.052; // spline units/sec
          const brakeRamp = Math.min(1, absDist / 0.065);
          const desiredSpeed = dir * maxSpeed * (0.18 + 0.82 * brakeRamp);
          speedRef.current = THREE.MathUtils.lerp(speedRef.current, desiredSpeed, delta * 3.2);
          uRef.current = ((uRef.current + speedRef.current * delta) % 1 + 1) % 1;

          // Smooth camera follow while riding
          const pose = getRailPoseAtU(uRef.current);
          if (state.clock.elapsedTime - lastSyncRef.current > 0.09) {
            lastSyncRef.current = state.clock.elapsedTime;
            updateJourneyRuntime({ trainT: uRef.current, speed: Math.abs(speedRef.current), doorsOpen: false });
            issueCameraCommand({
              type: 'focus',
              target: [pose.position.x, 1.5, pose.position.z],
              zoom: 22,
              duration: 0.45,
            });
          }
        }
      }
    } else if (stage === 'intro') {
      // Intro arrival into Boisar Station
      const targetU = STATION_STOPS[0].u;
      const diff = shortestSplineDelta(uRef.current, targetU);
      if (Math.abs(diff) > 0.003) {
        uRef.current = ((uRef.current + 0.03 * delta) % 1 + 1) % 1;
      }
    } else {
      // Living continuous Explore Mode cruising around the 4 districts
      if (stationDwellRef.current > 0) {
        stationDwellRef.current -= delta;
        speedRef.current = THREE.MathUtils.lerp(speedRef.current, 0, delta * 6);
      } else {
        const cruiseSpeed = 0.024;
        speedRef.current = THREE.MathUtils.lerp(speedRef.current, cruiseSpeed, delta * 2.2);
        const prevU = uRef.current;
        uRef.current = (uRef.current + speedRef.current * delta) % 1;

        // Pause briefly when passing each station
        for (const stop of STATION_STOPS) {
          if (prevU < stop.u && uRef.current >= stop.u) {
            stationDwellRef.current = 2.6;
            break;
          }
        }
      }

      if (state.clock.elapsedTime - lastSyncRef.current > 0.2) {
        lastSyncRef.current = state.clock.elapsedTime;
        updateJourneyRuntime({ trainT: uRef.current, doorsOpen: stationDwellRef.current > 0.4 });
      }
    }

    // Position and align every carriage + doors independently along the spline
    const doorsOpenAmount =
      (journey.active ? journey.doorsOpen : stationDwellRef.current > 0.4) ? 0.38 : 0.0;

    for (let i = 0; i < CARRIAGE_COUNT; i++) {
      const grp = carriageRefs.current[i];
      if (!grp) continue;
      const carU = uRef.current - i * CARRIAGE_SPACING_U;
      const pose = getRailPoseAtU(carU);
      grp.position.set(pose.position.x, pose.position.y + 0.14, pose.position.z);
      grp.rotation.set(0, pose.yaw, 0);

      const dl = doorLeftRefs.current[i];
      const dr = doorRightRefs.current[i];
      if (dl) dl.position.z = THREE.MathUtils.lerp(dl.position.z, 0.3 + doorsOpenAmount, delta * 8);
      if (dr) dr.position.z = THREE.MathUtils.lerp(dr.position.z, -0.3 - doorsOpenAmount, delta * 8);
    }
  });

  const handleTrainClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    triggerWorldEntity('trainHornAt');
    discoverSecret('train-horn');
    soundEngine.playTrainHorn();
  };

  return (
    <group
      onClick={handleTrainClick}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {carriageConfigs.map((cfg, idx) => (
        <group
          key={idx}
          ref={(el) => {
            carriageRefs.current[idx] = el;
          }}
        >
          {/* Bogies / Wheels */}
          {[-0.95, 0.95].map((zOff, bIdx) => (
            <group key={bIdx} position={[0, 0.18, zOff]}>
              <mesh castShadow>
                <boxGeometry args={[1.05, 0.22, 0.65]} />
                <meshStandardMaterial color={PALETTE.charcoal} metalness={0.5} />
              </mesh>
              {[-0.48, 0.48].map((xOff, wIdx) => (
                <mesh key={wIdx} position={[xOff, -0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.16, 0.16, 0.08, 12]} />
                  <meshStandardMaterial color="#94A3B8" metalness={0.75} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Main Cream Carriage Body */}
          <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.36, 1.24, 3.15]} />
            <meshStandardMaterial color={PALETTE.softWhite} roughness={0.55} />
          </mesh>

          {/* Iconic Western Railway Maroon Lower Band */}
          <mesh position={[0, 0.54, 0]}>
            <boxGeometry args={[1.38, 0.42, 3.16]} />
            <meshStandardMaterial color={PALETTE.trainMaroon} roughness={0.55} />
          </mesh>

          {/* Pastel Gold Accent Stripe */}
          <mesh position={[0, 0.78, 0]}>
            <boxGeometry args={[1.39, 0.09, 3.17]} />
            <meshStandardMaterial color={PALETTE.pastelYellow} roughness={0.45} />
          </mesh>

          {/* Roof & AC Units */}
          <mesh position={[0, 1.59, 0]} castShadow>
            <boxGeometry args={[1.28, 0.14, 3.1]} />
            <meshStandardMaterial color="#D6D3CB" roughness={0.7} />
          </mesh>

          {/* Passenger Windows */}
          {[-0.95, 0.95].map((zOff, wIdx) => (
            <mesh key={wIdx} position={[0, 1.12, zOff]}>
              <boxGeometry args={[1.39, 0.42, 0.65]} />
              <meshStandardMaterial
                color={headlightActive ? '#FEF08A' : '#334155'}
                emissive={headlightActive ? '#FDE047' : '#000000'}
                emissiveIntensity={headlightActive ? 0.6 : 0}
              />
            </mesh>
          ))}

          {/* Sliding Doors (Open at stations!) */}
          <mesh
            ref={(el) => {
              doorLeftRefs.current[idx] = el;
            }}
            position={[0.69, 0.92, 0.3]}
          >
            <boxGeometry args={[0.04, 1.0, 0.52]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.35} />
          </mesh>
          <mesh
            ref={(el) => {
              doorRightRefs.current[idx] = el;
            }}
            position={[0.69, 0.92, -0.3]}
          >
            <boxGeometry args={[0.04, 1.0, 0.52]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.35} />
          </mesh>

          {/* Front Cab Windshield & Headlights */}
          {cfg.isFrontCab && (
            <group position={[0, 0.95, 1.58]}>
              <mesh position={[0, 0.18, 0]}>
                <boxGeometry args={[1.1, 0.45, 0.08]} />
                <meshStandardMaterial color="#1E293B" roughness={0.2} />
              </mesh>
              {/* Warm Dual Headlights */}
              {[-0.4, 0.4].map((x, hIdx) => (
                <mesh key={hIdx} position={[x, -0.35, 0.02]}>
                  <sphereGeometry args={[0.1, 10, 10]} />
                  <meshStandardMaterial
                    color="#FEF9C3"
                    emissive="#FACC15"
                    emissiveIntensity={headlightActive ? 2.2 : 0.7}
                  />
                </mesh>
              ))}
            </group>
          )}

          {/* Pantograph touching overhead catenary wire */}
          {cfg.hasPantograph && (
            <group position={[0, 1.72, 0]}>
              <mesh position={[0, 0.28, 0]} rotation={[0.45, 0, 0]}>
                <boxGeometry args={[0.06, 0.65, 0.06]} />
                <meshStandardMaterial color={PALETTE.terracotta} />
              </mesh>
              <mesh position={[0, 0.58, 0]}>
                <boxGeometry args={[0.75, 0.04, 0.08]} />
                <meshStandardMaterial color={PALETTE.charcoal} metalness={0.6} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
