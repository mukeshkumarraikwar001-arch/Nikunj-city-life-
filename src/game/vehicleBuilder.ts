import * as THREE from 'three';

export type VehicleKind = 'sedan' | 'taxi' | 'van';

export interface VehicleInstance {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  loopIndex: number;
  segmentIndex: number;
  t: number;
  speed: number;
  halfWidth: number;
  halfLength: number;
}

export interface RoadLoop {
  points: THREE.Vector3[];
}

export function createVehicleMesh(
  kind: VehicleKind,
  bodyHex: number,
  contactShadowTex: THREE.CanvasTexture
): { group: THREE.Group; wheels: THREE.Object3D[]; halfWidth: number; halfLength: number } {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const isVan = kind === 'van';
  const length = isVan ? 4.8 : 4.2;
  const width = isVan ? 2.02 : 1.88;
  const chassisH = isVan ? 0.92 : 0.68;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: bodyHex,
    roughness: 0.28,
    metalness: 0.45,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e2e3c,
    roughness: 0.08,
    metalness: 0.8,
    clearcoat: 1.0,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x252a30,
    roughness: 0.72,
    metalness: 0.15,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f24,
    roughness: 0.88,
    metalness: 0.0,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6dc,
    roughness: 0.25,
    metalness: 0.92,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xffe4a8,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xd93c32,
    emissive: 0xb82018,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });

  // Lower chassis (+Z is forward)
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(width, chassisH, length),
    paintMat
  );
  chassis.position.y = 0.42 + chassisH / 2;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Front & rear bumpers
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.06, 0.2, 0.24),
    trimMat
  );
  frontBumper.position.set(0, 0.44, length / 2);
  group.add(frontBumper);

  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.06, 0.2, 0.22),
    trimMat
  );
  rearBumper.position.set(0, 0.44, -length / 2);
  group.add(rearBumper);

  // Cabin
  const cabinL = isVan ? 3.55 : 2.18;
  const cabinH = isVan ? 0.88 : 0.62;
  const cabinZ = isVan ? -0.35 : -0.18;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.16, cabinH, cabinL),
    paintMat
  );
  cabin.position.set(0, 0.42 + chassisH + cabinH / 2 - 0.02, cabinZ);
  cabin.castShadow = true;
  group.add(cabin);

  // Windows wrap band
  const windowBand = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.12, cabinH * 0.68, cabinL - 0.26),
    glassMat
  );
  windowBand.position.set(0, 0.42 + chassisH + cabinH * 0.46, cabinZ);
  group.add(windowBand);

  // Windshield
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.28, cabinH * 0.68, 0.12),
    glassMat
  );
  windshield.position.set(0, 0.42 + chassisH + cabinH * 0.46, cabinZ + cabinL / 2 - 0.02);
  group.add(windshield);

  // Taxi roof sign
  if (kind === 'taxi') {
    const signBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.18, 0.26),
      new THREE.MeshStandardMaterial({
        color: 0xf7e7a8,
        emissive: 0xd9a82e,
        emissiveIntensity: 0.7,
        roughness: 0.3,
      })
    );
    signBase.position.set(0, 0.42 + chassisH + cabinH + 0.08, -0.12);
    group.add(signBase);
  }

  // Headlights & Taillights
  [-0.62, 0.62].forEach((ox) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headlightMat);
    hl.position.set(ox, 0.78, length / 2 + 0.01);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.08), taillightMat);
    tl.position.set(ox, 0.8, -length / 2 - 0.01);
    group.add(tl);
  });

  // 4 Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const zOffset = isVan ? 1.52 : 1.3;
  const wheelCoords: [number, number][] = [
    [-width / 2 - 0.02, zOffset],
    [width / 2 + 0.02, zOffset],
    [-width / 2 - 0.02, -zOffset],
    [width / 2 + 0.02, -zOffset],
  ];

  wheelCoords.forEach(([wx, wz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.38, wz);

    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = true;
    pivot.add(tire);

    const rim = new THREE.Mesh(rimGeo, rimMat);
    pivot.add(rim);

    group.add(pivot);
    wheels.push(pivot);
  });

  // Ground contact shadow
  const shadowGeo = new THREE.PlaneGeometry(width + 1.1, length + 1.2);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.y = 0.035;
  group.add(shadow);

  return {
    group,
    wheels,
    halfWidth: width / 2 + 0.15,
    halfLength: length / 2 + 0.15,
  };
}

export function spawnTraffic(
  scene: THREE.Scene,
  loops: RoadLoop[],
  contactShadowTex: THREE.CanvasTexture
): VehicleInstance[] {
  const specs: Array<{
    kind: VehicleKind;
    color: number;
    loopIndex: number;
    segmentIndex: number;
    t: number;
    speed: number;
  }> = [
    // Outer ring road (clockwise)
    { kind: 'taxi', color: 0xebb42a, loopIndex: 0, segmentIndex: 0, t: 0.25, speed: 9.8 },
    { kind: 'sedan', color: 0x2f5f7a, loopIndex: 0, segmentIndex: 1, t: 0.45, speed: 8.6 },
    { kind: 'van', color: 0xe6e4de, loopIndex: 0, segmentIndex: 2, t: 0.3, speed: 7.4 },
    { kind: 'sedan', color: 0x8f3832, loopIndex: 0, segmentIndex: 3, t: 0.6, speed: 9.2 },
    // Inner counter-clockwise ring
    { kind: 'sedan', color: 0x3b6e5c, loopIndex: 1, segmentIndex: 0, t: 0.65, speed: 8.1 },
    { kind: 'taxi', color: 0xebb42a, loopIndex: 1, segmentIndex: 2, t: 0.2, speed: 9.0 },
  ];

  return specs.map((spec) => {
    const built = createVehicleMesh(spec.kind, spec.color, contactShadowTex);
    scene.add(built.group);
    return {
      ...built,
      loopIndex: spec.loopIndex,
      segmentIndex: spec.segmentIndex,
      t: spec.t,
      speed: spec.speed,
    };
  });
}
