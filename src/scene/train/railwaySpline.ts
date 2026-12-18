import * as THREE from 'three';

/**
 * Continuous closed-loop railway path connecting all 4 districts:
 * 0.04 -> Boisar Station (-31, 0.35, 11)
 * 0.28 -> Campus Halt (-22, 0.35, -14)
 * 0.56 -> Tech City Station (18, 0.35, -17)
 * 0.81 -> Mumbai Terminus (27, 0.35, 14)
 * Coastal viaduct loop back to Boisar
 */
const WAYPOINTS: THREE.Vector3[] = [
  new THREE.Vector3(-34, 0.35, 18),   // South Boisar curve
  new THREE.Vector3(-31, 0.35, 10),   // Boisar Station straight
  new THREE.Vector3(-29, 0.35, 0),    // Boisar level crossing
  new THREE.Vector3(-26, 0.35, -10),  // Approaching Campus
  new THREE.Vector3(-20, 0.35, -15),  // Campus Station
  new THREE.Vector3(-8, 0.35, -17),   // Inter-district greenway
  new THREE.Vector3(6, 0.35, -18),    // Entering Tech City
  new THREE.Vector3(20, 0.35, -17),   // Tech City Station
  new THREE.Vector3(31, 0.35, -12),   // East curve
  new THREE.Vector3(33, 0.35, 2),     // Harbour approach
  new THREE.Vector3(28, 0.35, 14),    // Mumbai Terminus
  new THREE.Vector3(16, 0.35, 23),    // Coastal viaduct east
  new THREE.Vector3(-4, 0.35, 25),    // Coastal sea bridge
  new THREE.Vector3(-22, 0.35, 23),   // Back toward Boisar
];

export const RAILWAY_CURVE = new THREE.CatmullRomCurve3(WAYPOINTS, true, 'catmullrom', 0.45);

// High-resolution arc-length lookup ensures realistic speed and carriage spacing
export const RAILWAY_TOTAL_LENGTH = RAILWAY_CURVE.getLength();

export function getRailPoseAtU(uNormalized: number): {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  yaw: number;
} {
  const u = ((uNormalized % 1) + 1) % 1;
  const position = RAILWAY_CURVE.getPointAt(u);
  const tangent = RAILWAY_CURVE.getTangentAt(u).normalize();
  const yaw = Math.atan2(tangent.x, tangent.z);
  return { position, tangent, yaw };
}

/**
 * Station U parameters calibrated directly to the station points on the spline
 */
export const STATION_STOPS = [
  { id: 'boisar', name: 'BOISAR', subtitle: 'Chapter 01 — The Beginning', u: 0.055 },
  { id: 'campus', name: 'CAMPUS', subtitle: 'Chapter 02 — The Learning Phase', u: 0.275 },
  { id: 'tech-city', name: 'TECH CITY', subtitle: 'Chapter 03 — The Building Phase', u: 0.505 },
  { id: 'mumbai', name: 'MUMBAI', subtitle: 'Chapter 04 — The Future', u: 0.725 },
] as const;

export function shortestSplineDelta(fromU: number, toU: number): number {
  let diff = toU - fromU;
  if (diff > 0.5) diff -= 1;
  if (diff < -0.5) diff += 1;
  return diff;
}
