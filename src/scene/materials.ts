import * as THREE from 'three';

export const PALETTE = {
  skyBlue: '#DDEFF7',
  oceanBlue: '#78BDD2',
  softWhite: '#FFFDF5',
  warmCream: '#F4ECD8',
  grassGreen: '#91BF83',
  forestGreen: '#49795D',
  terracotta: '#D88561',
  pastelYellow: '#F7D681',
  roadGrey: '#737C84',
  pavement: '#D9D5CC',
  primaryBlue: '#477CF6',
  charcoal: '#202B35',
  deepNavy: '#1C2C40',
  glassCyan: '#B7DFEE',
  darkSteel: '#3B4856',
  trainMaroon: '#7B2D3B',
  autoGreen: '#3C8D50',
  busRed: '#D44D44',
  woodWarm: '#A67249',
  sandLight: '#EFE0BC',
} as const;

/**
 * Creates a rounded rectangular box geometry via ExtrudeGeometry so buildings
 * and vehicles have handcrafted chamfered/bevelled silhouettes instead of sharp cubes.
 */
export function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius = 0.25,
  bevelSize = 0.08
): THREE.ExtrudeGeometry {
  const w = Math.max(0.1, width - bevelSize * 2);
  const d = Math.max(0.1, depth - bevelSize * 2);
  const r = Math.min(radius, w / 2 - 0.01, d / 2 - 0.01);

  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;

  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + d - r);
  shape.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  shape.lineTo(x + r, y + d);
  shape.quadraticCurveTo(x, y + d, x, y + d - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: Math.max(0.05, height - bevelSize * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize,
    bevelThickness: bevelSize,
  };

  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  // Rotate so extrusion axis aligns with +Y (up) and base rests at y = 0
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, bevelSize, 0);
  geom.computeVertexNormals();
  return geom;
}

// Shared reusable materials to keep draw-call overhead low
export const SHARED_MATERIALS = {
  creamWall: new THREE.MeshStandardMaterial({ color: PALETTE.warmCream, roughness: 0.85, metalness: 0.04 }),
  softWhiteWall: new THREE.MeshStandardMaterial({ color: PALETTE.softWhite, roughness: 0.82, metalness: 0.04 }),
  terracotta: new THREE.MeshStandardMaterial({ color: PALETTE.terracotta, roughness: 0.78, metalness: 0.05 }),
  pastelYellow: new THREE.MeshStandardMaterial({ color: PALETTE.pastelYellow, roughness: 0.72, metalness: 0.06 }),
  forestGreen: new THREE.MeshStandardMaterial({ color: PALETTE.forestGreen, roughness: 0.85, metalness: 0.02 }),
  grassGreen: new THREE.MeshStandardMaterial({ color: PALETTE.grassGreen, roughness: 0.9, metalness: 0.0 }),
  roadGrey: new THREE.MeshStandardMaterial({ color: PALETTE.roadGrey, roughness: 0.92, metalness: 0.04 }),
  pavement: new THREE.MeshStandardMaterial({ color: PALETTE.pavement, roughness: 0.88, metalness: 0.02 }),
  charcoal: new THREE.MeshStandardMaterial({ color: PALETTE.charcoal, roughness: 0.68, metalness: 0.18 }),
  darkSteel: new THREE.MeshStandardMaterial({ color: PALETTE.darkSteel, roughness: 0.45, metalness: 0.55 }),
  primaryBlue: new THREE.MeshStandardMaterial({ color: PALETTE.primaryBlue, roughness: 0.55, metalness: 0.15 }),
  deepNavy: new THREE.MeshStandardMaterial({ color: PALETTE.deepNavy, roughness: 0.55, metalness: 0.25 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: PALETTE.glassCyan,
    roughness: 0.15,
    metalness: 0.1,
    transmission: 0.35,
    transparent: true,
    opacity: 0.84,
  }),
  wood: new THREE.MeshStandardMaterial({ color: PALETTE.woodWarm, roughness: 0.88, metalness: 0.03 }),
};
