import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '../../store/useWorldStore';
import { soundEngine } from '../../audio/soundEngine';

const SPEECH_LINES = [
  'Welcome to my world!',
  "Want to see what I've built?",
  'This is where I study.',
  "Let's explore my projects.",
  'Ready for the next destination?',
];

// Identity palette matched to Faiz Ahmad's portrait
const SKIN_TONE = '#DFA982';
const HAIR_DARK = '#14161A';
const STUBBLE_TONE = '#3B302A';
const SUIT_BLACK = '#191C21';
const SHIRT_BLACK = '#101216';
const TIE_BLACK = '#232830';
const TROUSER_BLACK = '#15181D';
const BOOT_BLACK = '#0D0F12';

export function FaizAvatar() {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);

  const posRef = useRef(new THREE.Vector3(-35.5, 0.15, 16.5));
  const speechIndexRef = useRef(0);
  const [showBubble, setShowBubble] = useState(false);

  const avatarState = useWorldStore((s) => s.avatar);
  const stage = useWorldStore((s) => s.stage);
  const setAvatarAction = useWorldStore((s) => s.setAvatarAction);
  const clearAvatarSpeech = useWorldStore((s) => s.clearAvatarSpeech);
  const discoverSecret = useWorldStore((s) => s.discoverSecret);

  useEffect(() => {
    if (!avatarState.speech) {
      setShowBubble(false);
      return;
    }
    setShowBubble(true);
    const timer = window.setTimeout(() => {
      setShowBubble(false);
      clearAvatarSpeech();
    }, 4500);
    return () => clearTimeout(timer);
  }, [avatarState.speech, avatarState.speechSeq, clearAvatarSpeech]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const grp = groupRef.current;
    if (!grp) return;

    if (stage === 'intro') {
      posRef.current.lerp(new THREE.Vector3(-30.5, 0.72, 10.5), delta * 4);
    } else if (avatarState.targetPosition) {
      const target = new THREE.Vector3(
        avatarState.targetPosition[0],
        0.15,
        avatarState.targetPosition[2]
      );
      const dist = posRef.current.distanceTo(target);
      if (dist > 0.25) {
        const dir = target.clone().sub(posRef.current).normalize();
        posRef.current.addScaledVector(dir, Math.min(dist, delta * 5.8));
        const targetYaw = Math.atan2(dir.x, dir.z);
        grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetYaw, delta * 8);
      } else if (avatarState.action === 'walking') {
        setAvatarAction('waving');
      }
    }

    grp.position.copy(posRef.current);

    const isWalking =
      avatarState.action === 'walking' &&
      avatarState.targetPosition &&
      posRef.current.distanceTo(
        new THREE.Vector3(avatarState.targetPosition[0], 0.15, avatarState.targetPosition[2])
      ) > 0.25;

    const isWaving = avatarState.action === 'waving' || stage === 'intro';

    // Subtle idle breathing
    grp.position.y += Math.sin(t * 2.4) * 0.02;

    if (headRef.current) {
      headRef.current.rotation.y = isWaving ? Math.sin(t * 1.6) * 0.2 : Math.sin(t * 0.7) * 0.12;
      headRef.current.rotation.z = isWaving ? 0.05 : 0;
    }

    // Automatic eye blink every ~3.6 seconds
    const blinkCycle = t % 3.6;
    const eyeScaleY = blinkCycle > 3.45 ? 0.12 : 1.0;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY;
      rightEyeRef.current.scale.y = eyeScaleY;
    }

    if (isWalking) {
      const swing = Math.sin(t * 10) * 0.65;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.7;
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = swing * 0.7;
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.1, delta * 8);
      }
    } else if (isWaving) {
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, delta * 8);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, delta * 8);
      if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, delta * 8);
      if (rightArmRef.current) {
        rightArmRef.current.rotation.z = -2.35 + Math.sin(t * 7.5) * 0.35;
        rightArmRef.current.rotation.x = 0.15;
      }
    } else {
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, delta * 8);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, delta * 8);
      if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(t * 1.4) * 0.04;
      if (rightArmRef.current) {
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.08, delta * 8);
        rightArmRef.current.rotation.x = -Math.sin(t * 1.4) * 0.04;
      }
    }
  });

  const handleAvatarClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const line = SPEECH_LINES[speechIndexRef.current % SPEECH_LINES.length];
    speechIndexRef.current += 1;
    setAvatarAction('waving', line);
    discoverSecret('avatar-wave');
    soundEngine.playSecretFound();
  };

  return (
    <group
      ref={groupRef}
      position={[-35.5, 0.15, 16.5]}
      scale={1.42}
      onClick={handleAvatarClick}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* Contextual Speech Bubble */}
      {showBubble && avatarState.speech && (
        <Html position={[0, 2.48, 0]} center zIndexRange={[18, 0]}>
          <div className="pointer-events-none w-max max-w-[210px] rounded-2xl border border-[#202B35]/10 bg-[#FFFDF5]/95 px-3 py-1.5 text-center text-xs font-medium text-[#202B35] shadow-lg">
            {avatarState.speech}
          </div>
        </Html>
      )}

      {/* Tailored All-Black Suit Jacket */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <boxGeometry args={[0.45, 0.56, 0.25]} />
        <meshStandardMaterial color={SUIT_BLACK} roughness={0.62} />
      </mesh>
      {/* Structured Suit Lapels */}
      <mesh position={[-0.08, 0.96, 0.128]} rotation={[0, 0, 0.22]}>
        <boxGeometry args={[0.06, 0.34, 0.02]} />
        <meshStandardMaterial color="#23272E" roughness={0.55} />
      </mesh>
      <mesh position={[0.08, 0.96, 0.128]} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[0.06, 0.34, 0.02]} />
        <meshStandardMaterial color="#23272E" roughness={0.55} />
      </mesh>
      {/* Black Button-Down Dress Shirt & Monochrome Black Tie */}
      <mesh position={[0, 0.98, 0.126]}>
        <boxGeometry args={[0.14, 0.32, 0.018]} />
        <meshStandardMaterial color={SHIRT_BLACK} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.92, 0.138]}>
        <boxGeometry args={[0.045, 0.26, 0.018]} />
        <meshStandardMaterial color={TIE_BLACK} roughness={0.5} />
      </mesh>
      {/* Folded Black Pocket Square */}
      <mesh position={[0.13, 0.99, 0.132]} rotation={[0, 0, 0.2]}>
        <coneGeometry args={[0.04, 0.055, 3]} />
        <meshStandardMaterial color="#2B3038" roughness={0.55} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 1.18, 0]}>
        <cylinderGeometry args={[0.065, 0.075, 0.1, 10]} />
        <meshStandardMaterial color={SKIN_TONE} roughness={0.72} />
      </mesh>

      {/* Left Arm + Metallic Wristwatch */}
      <group ref={leftArmRef} position={[-0.295, 1.08, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.32, 6, 8]} />
          <meshStandardMaterial color={SUIT_BLACK} roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.37, 0]}>
          <cylinderGeometry args={[0.076, 0.076, 0.04, 12]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshStandardMaterial color={SKIN_TONE} roughness={0.72} />
        </mesh>
      </group>

      {/* Right Arm (Waves to Visitors) */}
      <group ref={rightArmRef} position={[0.295, 1.08, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.32, 6, 8]} />
          <meshStandardMaterial color={SUIT_BLACK} roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshStandardMaterial color={SKIN_TONE} roughness={0.72} />
        </mesh>
      </group>

      {/* Fitted Black Trousers + Dark Chelsea Boots */}
      <group ref={leftLegRef} position={[-0.11, 0.58, 0]}>
        <mesh position={[0, -0.24, 0]} castShadow>
          <capsuleGeometry args={[0.078, 0.36, 6, 8]} />
          <meshStandardMaterial color={TROUSER_BLACK} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.5, 0.04]} castShadow>
          <boxGeometry args={[0.14, 0.12, 0.24]} />
          <meshStandardMaterial color={BOOT_BLACK} roughness={0.4} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.11, 0.58, 0]}>
        <mesh position={[0, -0.24, 0]} castShadow>
          <capsuleGeometry args={[0.078, 0.36, 6, 8]} />
          <meshStandardMaterial color={TROUSER_BLACK} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.5, 0.04]} castShadow>
          <boxGeometry args={[0.14, 0.12, 0.24]} />
          <meshStandardMaterial color={BOOT_BLACK} roughness={0.4} />
        </mesh>
      </group>

      {/* Head matched to Faiz's facial structure, curly textured top hair & trimmed stubble */}
      <group ref={headRef} position={[0, 1.39, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.215, 18, 18]} />
          <meshStandardMaterial color={SKIN_TONE} roughness={0.72} />
        </mesh>

        {/* Ears */}
        <mesh position={[-0.21, -0.01, 0]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color={SKIN_TONE} roughness={0.75} />
        </mesh>
        <mesh position={[0.21, -0.01, 0]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color={SKIN_TONE} roughness={0.75} />
        </mesh>

        {/* Tapered Back/Sides Hair */}
        <mesh position={[0, 0.06, -0.03]} castShadow>
          <sphereGeometry args={[0.222, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          <meshStandardMaterial color={HAIR_DARK} roughness={0.88} />
        </mesh>

        {/* Textured Wavy/Curly Top Hair Volume */}
        {[
          [-0.08, 0.2, 0.06, 0.1],
          [0.0, 0.22, 0.08, 0.11],
          [0.08, 0.2, 0.05, 0.095],
          [-0.05, 0.21, -0.02, 0.1],
          [0.05, 0.21, -0.02, 0.1],
          [0.0, 0.19, 0.13, 0.075],
        ].map(([x, y, z, r], idx) => (
          <mesh key={idx} position={[x, y, z]} castShadow>
            <dodecahedronGeometry args={[r, 1]} />
            <meshStandardMaterial color={HAIR_DARK} roughness={0.9} />
          </mesh>
        ))}

        {/* Defined Eyebrows */}
        <mesh position={[-0.07, 0.075, 0.185]} rotation={[0, 0, 0.08]}>
          <boxGeometry args={[0.068, 0.018, 0.025]} />
          <meshStandardMaterial color={HAIR_DARK} />
        </mesh>
        <mesh position={[0.07, 0.075, 0.185]} rotation={[0, 0, -0.08]}>
          <boxGeometry args={[0.068, 0.018, 0.025]} />
          <meshStandardMaterial color={HAIR_DARK} />
        </mesh>

        {/* Eyes */}
        <mesh ref={leftEyeRef} position={[-0.07, 0.025, 0.19]}>
          <sphereGeometry args={[0.023, 8, 8]} />
          <meshStandardMaterial color="#1B1410" />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.07, 0.025, 0.19]}>
          <sphereGeometry args={[0.023, 8, 8]} />
          <meshStandardMaterial color="#1B1410" />
        </mesh>

        {/* Subtle Nose */}
        <mesh position={[0, -0.01, 0.215]}>
          <boxGeometry args={[0.032, 0.055, 0.035]} />
          <meshStandardMaterial color="#D49870" roughness={0.75} />
        </mesh>

        {/* Light Trimmed Moustache & Chin Stubble */}
        <mesh position={[0, -0.055, 0.195]}>
          <boxGeometry args={[0.085, 0.018, 0.025]} />
          <meshStandardMaterial color={STUBBLE_TONE} roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.115, 0.14]} rotation={[0.35, 0, 0]}>
          <sphereGeometry args={[0.13, 12, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45]} />
          <meshStandardMaterial color={STUBBLE_TONE} roughness={0.92} transparent opacity={0.52} />
        </mesh>
      </group>
    </group>
  );
}
