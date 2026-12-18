import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { LightingMode, useWorldStore } from '../../store/useWorldStore';
import { soundEngine } from '../../audio/soundEngine';

const THEME_CONFIG: Record<
  LightingMode,
  {
    sky: string;
    fog: string;
    sunColor: string;
    sunIntensity: number;
    sunPos: [number, number, number];
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    ambientIntensity: number;
  }
> = {
  day: {
    sky: '#DDEFF7',
    fog: '#DDEFF7',
    sunColor: '#FFF5E0',
    sunIntensity: 1.95,
    sunPos: [48, 62, 36],
    hemiSky: '#DDEFF7',
    hemiGround: '#D88561',
    hemiIntensity: 0.78,
    ambientIntensity: 0.38,
  },
  sunset: {
    sky: '#F7C9A5',
    fog: '#F4B892',
    sunColor: '#FF9E64',
    sunIntensity: 1.55,
    sunPos: [-56, 26, 40],
    hemiSky: '#FFD2B3',
    hemiGround: '#6B4E57',
    hemiIntensity: 0.65,
    ambientIntensity: 0.32,
  },
  night: {
    sky: '#142238',
    fog: '#17263D',
    sunColor: '#9CC4FF',
    sunIntensity: 0.85,
    sunPos: [-36, 52, -32],
    hemiSky: '#355482',
    hemiGround: '#18222F',
    hemiIntensity: 0.45,
    ambientIntensity: 0.25,
  },
};

export function LightingAndSky() {
  const lighting = useWorldStore((s) => s.lighting);
  const lowPower = useWorldStore((s) => s.lowPowerMode);
  const setLighting = useWorldStore((s) => s.setLighting);
  const discoverSecret = useWorldStore((s) => s.discoverSecret);
  const { scene } = useThree();

  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const moonRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const starsMatRef = useRef<THREE.PointsMaterial>(null);

  const curSky = useMemo(() => new THREE.Color(THEME_CONFIG.day.sky), []);
  const curSun = useMemo(() => new THREE.Color(THEME_CONFIG.day.sunColor), []);
  const curHemiSky = useMemo(() => new THREE.Color(THEME_CONFIG.day.hemiSky), []);
  const curHemiGround = useMemo(() => new THREE.Color(THEME_CONFIG.day.hemiGround), []);
  const targetColor = useMemo(() => new THREE.Color(), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  // Deterministic starfield positions
  const starGeo = useMemo(() => {
    const count = lowPower ? 140 : 300;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const r = 72 + (i % 25) * 1.8;
      const y = 32 + ((i * 17) % 45);
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [lowPower]);

  // Fluffy miniature cloud cluster specs
  const clouds = useMemo(
    () => [
      { pos: [-46, 26, -34] as [number, number, number], scale: 1.3, speed: 0.45 },
      { pos: [12, 29, -40] as [number, number, number], scale: 1.5, speed: 0.35 },
      { pos: [44, 25, 4] as [number, number, number], scale: 1.15, speed: 0.5 },
      { pos: [-18, 28, 38] as [number, number, number], scale: 1.35, speed: 0.4 },
      { pos: [28, 27, 36] as [number, number, number], scale: 1.1, speed: 0.55 },
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const cfg = THEME_CONFIG[lighting];
    // ~3.5s smooth atmospheric transition
    const alpha = 1 - Math.exp(-delta * 1.25);

    targetColor.set(cfg.sky);
    curSky.lerp(targetColor, alpha);
    scene.background = curSky;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(curSky);
    }

    if (dirLightRef.current) {
      targetColor.set(cfg.sunColor);
      curSun.lerp(targetColor, alpha);
      dirLightRef.current.color.copy(curSun);
      dirLightRef.current.intensity = THREE.MathUtils.lerp(
        dirLightRef.current.intensity,
        cfg.sunIntensity,
        alpha
      );
      targetPos.set(...cfg.sunPos);
      dirLightRef.current.position.lerp(targetPos, alpha);
    }

    if (hemiLightRef.current) {
      targetColor.set(cfg.hemiSky);
      curHemiSky.lerp(targetColor, alpha);
      hemiLightRef.current.color.copy(curHemiSky);

      targetColor.set(cfg.hemiGround);
      curHemiGround.lerp(targetColor, alpha);
      hemiLightRef.current.groundColor.copy(curHemiGround);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        cfg.hemiIntensity,
        alpha
      );
    }

    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(
        ambientLightRef.current.intensity,
        cfg.ambientIntensity,
        alpha
      );
    }

    if (starsMatRef.current) {
      const targetOpacity = lighting === 'night' ? 0.9 : lighting === 'sunset' ? 0.25 : 0;
      starsMatRef.current.opacity = THREE.MathUtils.lerp(
        starsMatRef.current.opacity,
        targetOpacity,
        alpha
      );
    }

    if (moonRef.current) {
      const targetY = lighting === 'night' ? 36 : -22;
      moonRef.current.position.y = THREE.MathUtils.lerp(moonRef.current.position.y, targetY, alpha);
      moonRef.current.rotation.y += delta * 0.12;
    }

    if (cloudsRef.current) {
      const t = state.clock.elapsedTime;
      cloudsRef.current.children.forEach((child, idx) => {
        const spec = clouds[idx];
        if (!spec) return;
        const offset = ((t * spec.speed + idx * 14) % 120) - 60;
        child.position.x = offset;
        child.position.y = spec.pos[1] + Math.sin(t * 0.5 + idx) * 0.45;
      });
    }
  });

  const handleMoonClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (lighting === 'night') {
      setLighting('day');
      discoverSecret('moon-day');
      soundEngine.playSecretFound();
    }
  };

  return (
    <>
      <fogExp2 attach="fog" args={[THEME_CONFIG.day.fog, 0.0012]} />
      <ambientLight ref={ambientLightRef} intensity={0.38} color="#FFFDF5" />
      <hemisphereLight
        ref={hemiLightRef}
        args={[THEME_CONFIG.day.hemiSky, THEME_CONFIG.day.hemiGround, THEME_CONFIG.day.hemiIntensity]}
      />
      <directionalLight
        ref={dirLightRef}
        castShadow
        position={THEME_CONFIG.day.sunPos}
        intensity={THEME_CONFIG.day.sunIntensity}
        shadow-mapSize-width={lowPower ? 1024 : 2048}
        shadow-mapSize-height={lowPower ? 1024 : 2048}
        shadow-camera-near={5}
        shadow-camera-far={170}
        shadow-camera-left={-64}
        shadow-camera-right={64}
        shadow-camera-top={54}
        shadow-camera-bottom={-54}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Starfield visible at Sunset & Night */}
      <points geometry={starGeo}>
        <pointsMaterial
          ref={starsMatRef}
          color="#FFFDF5"
          size={0.55}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>

      {/* Interactive Stylized Moon (Click in Night mode -> switches to Day!) */}
      <group
        ref={moonRef}
        position={[-32, -20, -28]}
        onClick={handleMoonClick}
        onPointerOver={() => {
          if (lighting === 'night') document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <sphereGeometry args={[3.4, 24, 24]} />
          <meshStandardMaterial
            color="#FFF7D6"
            emissive="#F7D681"
            emissiveIntensity={0.85}
            roughness={0.5}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[4.4, 20, 20]} />
          <meshBasicMaterial color="#F7D681" transparent opacity={0.14} />
        </mesh>
      </group>

      {/* Drifting miniature stylized clouds */}
      <group ref={cloudsRef}>
        {clouds.map((c, idx) => (
          <group key={idx} position={c.pos} scale={c.scale}>
            <mesh position={[0, 0, 0]} castShadow={false}>
              <sphereGeometry args={[2.1, 14, 14]} />
              <meshStandardMaterial
                color={lighting === 'sunset' ? '#FFE1C6' : lighting === 'night' ? '#364E6E' : '#FFFDF5'}
                roughness={0.95}
                transparent
                opacity={lighting === 'night' ? 0.45 : 0.88}
              />
            </mesh>
            <mesh position={[-1.9, -0.3, 0.2]}>
              <sphereGeometry args={[1.5, 12, 12]} />
              <meshStandardMaterial
                color={lighting === 'sunset' ? '#FFE1C6' : lighting === 'night' ? '#364E6E' : '#FFFDF5'}
                roughness={0.95}
                transparent
                opacity={lighting === 'night' ? 0.45 : 0.88}
              />
            </mesh>
            <mesh position={[1.9, -0.25, -0.2]}>
              <sphereGeometry args={[1.6, 12, 12]} />
              <meshStandardMaterial
                color={lighting === 'sunset' ? '#FFE1C6' : lighting === 'night' ? '#364E6E' : '#FFFDF5'}
                roughness={0.95}
                transparent
                opacity={lighting === 'night' ? 0.45 : 0.88}
              />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}
