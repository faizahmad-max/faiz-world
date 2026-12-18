import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { LightingAndSky } from './environment/LightingAndSky';
import { TerrainAndWater } from './environment/TerrainAndWater';
import { LivingWorld } from './environment/LivingWorld';
import { BoisarDistrict } from './districts/BoisarDistrict';
import { CampusDistrict } from './districts/CampusDistrict';
import { TechCityDistrict } from './districts/TechCityDistrict';
import { MumbaiDistrict } from './districts/MumbaiDistrict';
import { MumbaiLocalTrain } from './train/MumbaiLocalTrain';
import { FaizAvatar } from './character/FaizAvatar';
import { CameraRig } from './CameraRig';
import { LocationMarkers } from './components/LocationMarkers';
import { useWorldStore } from '../store/useWorldStore';

export function WorldCanvas() {
  const lowPower = useWorldStore((s) => s.lowPowerMode);
  const mode = useWorldStore((s) => s.mode);
  const setWebglSupported = useWorldStore((s) => s.setWebglSupported);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Pause rendering when tab is hidden or when full-screen Recruiter Mode is active
  const frameloop = tabHidden || mode === 'recruiter' ? 'never' : 'always';

  return (
    <div className="absolute inset-0 h-full w-full">
      <Canvas
        orthographic
        shadows={!lowPower}
        dpr={lowPower ? [1, 1.35] : [1, 2]}
        frameloop={frameloop}
        camera={{
          position: [58, 44, 58],
          zoom: 13.5,
          near: -200,
          far: 400,
        }}
        gl={{
          antialias: !lowPower,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setWebglSupported(false);
          });
        }}
        onDoubleClick={() => {
          useWorldStore.getState().resetCamera();
        }}
      >
        <Suspense fallback={null}>
          <LightingAndSky />
          <TerrainAndWater />
          <BoisarDistrict />
          <CampusDistrict />
          <TechCityDistrict />
          <MumbaiDistrict />
          <MumbaiLocalTrain />
          <FaizAvatar />
          <LivingWorld />
          <LocationMarkers />
          <CameraRig />
        </Suspense>
      </Canvas>
    </div>
  );
}
