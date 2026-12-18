import { ComponentRef, useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DEFAULT_CAMERA_TARGET, DEFAULT_CAMERA_ZOOM, useWorldStore } from '../store/useWorldStore';
import { DISTRICTS, DistrictId } from '../data/portfolioData';

// 45 deg horizontal azimuth, ~35 deg downward pitch (polar = 55 deg from zenith)
const ISO_OFFSET = new THREE.Vector3(58, 44, 58);

function getResponsiveDefaultZoom(width: number): number {
  if (width < 480) return 5.2;
  if (width < 768) return 7.2;
  if (width < 1100) return 10.5;
  return DEFAULT_CAMERA_ZOOM;
}

function nearestDistrictToPoint(x: number, z: number): DistrictId {
  let best: DistrictId = 'boisar';
  let bestDist = Infinity;
  for (const d of DISTRICTS) {
    const dx = x - d.cameraTarget[0];
    const dz = z - d.cameraTarget[2];
    const dist = dx * dx + dz * dz;
    if (dist < bestDist) {
      bestDist = dist;
      best = d.id;
    }
  }
  return best;
}

export function CameraRig() {
  const controlsRef = useRef<ComponentRef<typeof CameraControls>>(null);
  const lastCmdIdRef = useRef<number>(0);
  const lastDistrictSyncRef = useRef<number>(0);
  const { size } = useThree();

  const stage = useWorldStore((s) => s.stage);
  const mode = useWorldStore((s) => s.mode);
  const cameraCommand = useWorldStore((s) => s.cameraCommand);
  const setLiveCameraSnapshot = useWorldStore((s) => s.setLiveCameraSnapshot);
  const setActiveDistrict = useWorldStore((s) => s.setActiveDistrict);
  const setStage = useWorldStore((s) => s.setStage);
  const resetCamera = useWorldStore((s) => s.resetCamera);

  // Set initial isometric framing & responsive zoom on resize when idle
  const initialSetRef = useRef(false);
  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const z = getResponsiveDefaultZoom(size.width);
    if (!initialSetRef.current) {
      initialSetRef.current = true;
      ctrl.setLookAt(
        ISO_OFFSET.x,
        ISO_OFFSET.y,
        ISO_OFFSET.z,
        DEFAULT_CAMERA_TARGET[0],
        DEFAULT_CAMERA_TARGET[1],
        DEFAULT_CAMERA_TARGET[2],
        false
      );
      ctrl.zoomTo(z, false);
    } else if (!useWorldStore.getState().selectedLocationId && !useWorldStore.getState().journey.active) {
      ctrl.zoomTo(z, true);
    }
  }, [size.width]);

  // Cinematic 5-8s opening sequence: glide into Boisar -> wave -> return to overview
  useEffect(() => {
    if (stage !== 'intro') return;
    const timer = window.setTimeout(() => {
      if (useWorldStore.getState().stage === 'intro') {
        setStage('exploring');
        resetCamera();
      }
    }, 5200);
    return () => clearTimeout(timer);
  }, [stage, setStage, resetCamera]);

  // Execute queued camera commands smoothly (1.2-1.8s)
  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl || !cameraCommand || cameraCommand.id === lastCmdIdRef.current) return;
    lastCmdIdRef.current = cameraCommand.id;

    const responsiveScale = size.width < 768 ? 0.62 : 1;

    if (cameraCommand.type === 'focus' && cameraCommand.target) {
      const [tx, ty, tz] = cameraCommand.target;
      ctrl.setLookAt(
        tx + ISO_OFFSET.x,
        ty + ISO_OFFSET.y,
        tz + ISO_OFFSET.z,
        tx,
        ty,
        tz,
        true
      );
      if (cameraCommand.zoom) {
        ctrl.zoomTo(cameraCommand.zoom * responsiveScale, true);
      }
    } else if (cameraCommand.type === 'reset') {
      const z = getResponsiveDefaultZoom(size.width);
      ctrl.setLookAt(
        ISO_OFFSET.x,
        ISO_OFFSET.y,
        ISO_OFFSET.z,
        DEFAULT_CAMERA_TARGET[0],
        DEFAULT_CAMERA_TARGET[1],
        DEFAULT_CAMERA_TARGET[2],
        true
      );
      ctrl.zoomTo(z, true);
    } else if (cameraCommand.type === 'restore' && cameraCommand.position && cameraCommand.target) {
      ctrl.setLookAt(
        cameraCommand.position[0],
        cameraCommand.position[1],
        cameraCommand.position[2],
        cameraCommand.target[0],
        cameraCommand.target[1],
        cameraCommand.target[2],
        true
      );
      if (cameraCommand.zoom) {
        ctrl.zoomTo(cameraCommand.zoom, true);
      }
    } else if (cameraCommand.type === 'zoomIn') {
      ctrl.zoom(ctrl.camera.zoom * 0.25, true);
    } else if (cameraCommand.type === 'zoomOut') {
      ctrl.zoom(-ctrl.camera.zoom * 0.22, true);
    } else if (cameraCommand.type === 'rotate') {
      ctrl.rotate(cameraCommand.azimuthDelta ?? Math.PI / 4, 0, true);
    }
  }, [cameraCommand, size.width]);

  // Keyboard navigation + Escape to close panels
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const ctrl = controlsRef.current;
      if (!ctrl) return;

      if (e.key === 'Escape') {
        const s = useWorldStore.getState();
        if (s.caseStudySlug) {
          s.openCaseStudy(null);
        } else if (s.selectedLocationId || s.previewProjectSlug || s.menuOpen) {
          s.closePanels();
        }
        return;
      }

      if (useWorldStore.getState().mode === 'recruiter') return;

      const panStep = 4.5;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          ctrl.truck(0, -panStep, true);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          ctrl.truck(0, panStep, true);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          ctrl.truck(-panStep, 0, true);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          ctrl.truck(panStep, 0, true);
          break;
        case '=':
        case '+':
          ctrl.zoom(ctrl.camera.zoom * 0.22, true);
          break;
        case '-':
        case '_':
          ctrl.zoom(-ctrl.camera.zoom * 0.2, true);
          break;
        case 'r':
        case 'R':
          useWorldStore.getState().resetCamera();
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Clamp camera bounds above terrain & sync active district + live snapshot
  const tempTarget = useRef(new THREE.Vector3());
  const tempPos = useRef(new THREE.Vector3());

  useFrame((state) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;

    ctrl.getTarget(tempTarget.current);
    ctrl.getPosition(tempPos.current);

    // Prevent panning off the island or dropping under terrain
    const clampedX = THREE.MathUtils.clamp(tempTarget.current.x, -52, 52);
    const clampedZ = THREE.MathUtils.clamp(tempTarget.current.z, -38, 42);
    const clampedY = THREE.MathUtils.clamp(tempTarget.current.y, 0, 12);

    if (
      clampedX !== tempTarget.current.x ||
      clampedZ !== tempTarget.current.z ||
      clampedY !== tempTarget.current.y
    ) {
      ctrl.setTarget(clampedX, clampedY, clampedZ, false);
    }

    if (state.clock.elapsedTime - lastDistrictSyncRef.current > 0.25) {
      lastDistrictSyncRef.current = state.clock.elapsedTime;
      setLiveCameraSnapshot({
        position: [tempPos.current.x, tempPos.current.y, tempPos.current.z],
        target: [tempTarget.current.x, tempTarget.current.y, tempTarget.current.z],
        zoom: ctrl.camera.zoom,
      });

      if (!useWorldStore.getState().journey.active && mode === 'explore') {
        const nearest = nearestDistrictToPoint(tempTarget.current.x, tempTarget.current.z);
        if (nearest !== useWorldStore.getState().activeDistrict) {
          setActiveDistrict(nearest);
        }
      }
    }
  });

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.48}
      draggingSmoothTime={0.14}
      minZoom={5.8}
      maxZoom={46}
      minPolarAngle={0.42}
      maxPolarAngle={1.15}
      dollySpeed={0.85}
      truckSpeed={1.25}
      azimuthRotateSpeed={0.55}
      polarRotateSpeed={0.35}
      mouseButtons={{
        left: 2, // ACTION.TRUCK (drag to explore map)
        middle: 1, // ACTION.ROTATE
        right: 1, // ACTION.ROTATE
        wheel: 32, // ACTION.ZOOM (orthographic zoom)
      }}
      touches={{
        one: 128, // ACTION.TOUCH_TRUCK (one-finger pan on mobile)
        two: 65536, // ACTION.TOUCH_ZOOM_TRUCK (pinch zoom + pan on mobile)
        three: 0,
      }}
    />
  );
}
