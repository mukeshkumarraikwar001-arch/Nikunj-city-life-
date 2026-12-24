import * as THREE from 'three';
import type { EnterableHouse } from './enterableHouses';

export interface PedestrianAgent {
  group: THREE.Group;
  torsoMat: THREE.MeshStandardMaterial;
  baseShirtColor: number;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  path: THREE.Vector3[];
  segmentIndex: number;
  t: number;
  speed: number;
  phaseOffset: number;
  role: 'citizen' | 'homeowner';
  homeId: string | null;
  homePos: THREE.Vector3;
  hostile: boolean;
  aggroTimer: number;
  hp: number;
  downTimer: number;
  attackCooldown: number;
  hitFlash: number;
  isDead: boolean;
  deathTimer: number;
  knockVx: number;
  knockVy: number;
  knockVz: number;
  deathRollSign: number;
}

export function spawnPedestrians(
  scene: THREE.Scene,
  houses: EnterableHouse[] = []
): PedestrianAgent[] {
  const agents: PedestrianAgent[] = [];

  const shirtPalette = [
    0xc94a38,
    0x2f6f8f,
    0x4b8756,
    0xd4962d,
    0x73538c,
    0x2f3b4a,
    0xe07a5f,
    0x3a8c82,
    0xb84c6c,
  ];
  const pantsPalette = [0x262d36, 0x3b4858, 0x564b3e, 0x1e242c];
  const skinPalette = [0xdba984, 0xc48b63, 0xe8c09e, 0x8d5f41];

  const paths: THREE.Vector3[][] = [
    // Inner Central Plaza square strolls
    [
      new THREE.Vector3(-15.5, 0.1, -15.5),
      new THREE.Vector3(15.5, 0.1, -15.5),
      new THREE.Vector3(15.5, 0.1, 15.5),
      new THREE.Vector3(-15.5, 0.1, 15.5),
    ],
    [
      new THREE.Vector3(-13.8, 0.1, 13.8),
      new THREE.Vector3(13.8, 0.1, 13.8),
      new THREE.Vector3(13.8, 0.1, -13.8),
      new THREE.Vector3(-13.8, 0.1, -13.8),
    ],
    // Outer avenue pedestrian sidewalks
    [
      new THREE.Vector3(-31, 0.05, -24),
      new THREE.Vector3(-31, 0.05, 24),
      new THREE.Vector3(-33, 0.05, 24),
      new THREE.Vector3(-33, 0.05, -24),
    ],
    [
      new THREE.Vector3(31, 0.05, 24),
      new THREE.Vector3(31, 0.05, -24),
      new THREE.Vector3(33, 0.05, -24),
      new THREE.Vector3(33, 0.05, 24),
    ],
    [
      new THREE.Vector3(-28, 0.05, -31),
      new THREE.Vector3(28, 0.05, -31),
      new THREE.Vector3(28, 0.05, -33),
      new THREE.Vector3(-28, 0.05, -33),
    ],
    [
      new THREE.Vector3(28, 0.05, 31),
      new THREE.Vector3(-28, 0.05, 31),
      new THREE.Vector3(-28, 0.05, 33),
      new THREE.Vector3(28, 0.05, 33),
    ],
    // Outer residential lane loops in front of houses
    [
      new THREE.Vector3(-48, 0.05, 33.5),
      new THREE.Vector3(-20, 0.05, 33.5),
      new THREE.Vector3(20, 0.05, 33.5),
      new THREE.Vector3(48, 0.05, 33.5),
    ],
    [
      new THREE.Vector3(48, 0.05, -33.5),
      new THREE.Vector3(20, 0.05, -33.5),
      new THREE.Vector3(-20, 0.05, -33.5),
      new THREE.Vector3(-48, 0.05, -33.5),
    ],
  ];

  // Shared geometries for silky FPS
  const torsoGeo = new THREE.BoxGeometry(0.42, 0.52, 0.24);
  const headGeo = new THREE.BoxGeometry(0.26, 0.28, 0.26);
  const legGeo = new THREE.BoxGeometry(0.14, 0.68, 0.15);
  const armGeo = new THREE.BoxGeometry(0.11, 0.5, 0.11);
  const hairGeo = new THREE.BoxGeometry(0.28, 0.09, 0.28);

  const makeMeshGroup = (idx: number, shirtColor: number) => {
    const group = new THREE.Group();
    const torsoMat = new THREE.MeshStandardMaterial({
      color: shirtColor,
      roughness: 0.78,
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: pantsPalette[idx % pantsPalette.length],
      roughness: 0.85,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: skinPalette[idx % skinPalette.length],
      roughness: 0.62,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: idx % 3 === 0 ? 0x3b2c22 : 0x1b1918,
      roughness: 0.86,
    });

    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 1.06;
    torso.castShadow = true;
    group.add(torso);

    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.48;
    head.castShadow = true;
    group.add(head);

    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.y = 1.63;
    group.add(hair);

    const leftLeg = new THREE.Mesh(legGeo, pantsMat);
    leftLeg.position.set(-0.11, 0.42, 0);
    leftLeg.castShadow = true;
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, pantsMat);
    rightLeg.position.set(0.11, 0.42, 0);
    rightLeg.castShadow = true;
    group.add(rightLeg);

    const leftArm = new THREE.Mesh(armGeo, torsoMat);
    leftArm.position.set(-0.28, 1.05, 0);
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, torsoMat);
    rightArm.position.set(0.28, 1.05, 0);
    group.add(rightArm);

    return { group, torsoMat, leftLeg, rightLeg, leftArm, rightArm };
  };

  // 26 lively street citizens strolling plaza, sidewalks & neighborhood lanes
  const streetCount = 26;
  for (let i = 0; i < streetCount; i++) {
    const baseColor = shirtPalette[i % shirtPalette.length];
    const parts = makeMeshGroup(i, baseColor);
    const path = paths[i % paths.length];
    const segIdx = i % path.length;
    const t = (i * 0.29) % 1;
    const speed = 1.9 + (i % 4) * 0.36;

    const startPos = path[segIdx].clone().lerp(path[(segIdx + 1) % path.length], t);
    parts.group.position.copy(startPos);
    scene.add(parts.group);

    agents.push({
      ...parts,
      baseShirtColor: baseColor,
      path,
      segmentIndex: segIdx,
      t,
      speed,
      phaseOffset: i * 1.15,
      role: 'citizen',
      homeId: null,
      homePos: startPos.clone(),
      hostile: false,
      aggroTimer: 0,
      hp: 2,
      downTimer: 0,
      attackCooldown: 0,
      hitFlash: 0,
      isDead: false,
      deathTimer: 0,
      knockVx: 0,
      knockVy: 0,
      knockVz: 0,
      deathRollSign: i % 2 === 0 ? 1 : -1,
    });
  }

  // New City + Transport Nagar + Bridge Approach pedestrians (including crosswalk walkers across truck lanes!)
  const newCityPaths: THREE.Vector3[][] = [
    // Transport Nagar main freight road crossing right in front of depot & markets
    [new THREE.Vector3(560, 0.05, -230), new THREE.Vector3(560, 0.05, -142)],
    [new THREE.Vector3(618, 0.05, -142), new THREE.Vector3(618, 0.05, -230)],
    [new THREE.Vector3(522, 0.05, -158), new THREE.Vector3(648, 0.05, -158)],
    [new THREE.Vector3(540, 0.05, -70), new THREE.Vector3(540, 0.05, -90)],
    [new THREE.Vector3(635, 0.05, -90), new THREE.Vector3(635, 0.05, -70)],
    // Central Boulevard crossing near Grand Bridge East & Long Railway Station!
    [new THREE.Vector3(492, 0.05, -16), new THREE.Vector3(492, 0.05, 16)],
    [new THREE.Vector3(585, 0.05, -16), new THREE.Vector3(585, 0.05, 16)],
    [new THREE.Vector3(675, 0.05, 16), new THREE.Vector3(675, 0.05, -16)],
    // Long Railway Station platform crowd strolling along the 260m station
    [new THREE.Vector3(520, 1.38, -53.8), new THREE.Vector3(740, 1.38, -53.8)],
    [new THREE.Vector3(740, 1.38, -30.2), new THREE.Vector3(520, 1.38, -30.2)],
    // Model Colony & Kisan Mandi crossings
    [new THREE.Vector3(555, 0.05, 22), new THREE.Vector3(555, 0.05, 118)],
    [new THREE.Vector3(765, 0.05, -88), new THREE.Vector3(765, 0.05, -162)],
    [new THREE.Vector3(815, 0.05, -162), new THREE.Vector3(815, 0.05, -70)],
    // Textile Nagar, Tech Plaza & Steel Works walkers
    [new THREE.Vector3(790, 0.05, 22), new THREE.Vector3(790, 0.05, 118)],
    [new THREE.Vector3(965, 0.05, -88), new THREE.Vector3(1025, 0.05, -88)],
    [new THREE.Vector3(995, 0.05, 22), new THREE.Vector3(995, 0.05, 120)],
    // North cities & Sunrise Township
    [new THREE.Vector3(585, 0.05, -330), new THREE.Vector3(585, 0.05, -410)],
    [new THREE.Vector3(790, 0.05, -330), new THREE.Vector3(790, 0.05, -410)],
    [new THREE.Vector3(995, 0.05, -330), new THREE.Vector3(995, 0.05, -410)],
    [new THREE.Vector3(790, 0.05, 195), new THREE.Vector3(790, 0.05, 330)],
  ];
  newCityPaths.forEach((ncPath, i) => {
    const baseColor = shirtPalette[(i + 2) % shirtPalette.length];
    const parts = makeMeshGroup(i + 100, baseColor);
    const t = (i * 0.23) % 1;
    const speed = 2.0 + (i % 4) * 0.32;
    const startPos = ncPath[0].clone().lerp(ncPath[1], t);
    parts.group.position.copy(startPos);
    scene.add(parts.group);
    agents.push({
      ...parts,
      baseShirtColor: baseColor,
      path: ncPath,
      segmentIndex: 0,
      t,
      speed,
      phaseOffset: i * 1.37,
      role: 'citizen',
      homeId: null,
      homePos: ncPath[0].clone(),
      hostile: false,
      aggroTimer: 0,
      hp: 2,
      downTimer: 0,
      attackCooldown: 0,
      hitFlash: 0,
      isDead: false,
      deathTimer: 0,
      knockVx: 0,
      knockVy: 0,
      knockVz: 0,
      deathRollSign: i % 2 === 0 ? 1 : -1,
    });
  });

  // Homeowner NPCs stationed inside every neighbor's enterable house (My Home is safe!)
  houses.forEach((house, idx) => {
    if (house.isPlayerHome) return;
    const guardColor = 0x8f2d24; // distinct burgundy jacket so homeowner stands out inside house
    const parts = makeMeshGroup(idx + 50, guardColor);
    parts.group.position.copy(house.interiorNpcSpawn);
    scene.add(parts.group);

    agents.push({
      ...parts,
      baseShirtColor: guardColor,
      path: [house.interiorNpcSpawn.clone()],
      segmentIndex: 0,
      t: 0,
      speed: 3.1,
      phaseOffset: idx * 0.9,
      role: 'homeowner',
      homeId: house.id,
      homePos: house.interiorNpcSpawn.clone(),
      hostile: false,
      aggroTimer: 0,
      hp: 3,
      downTimer: 0,
      attackCooldown: 0,
      hitFlash: 0,
      isDead: false,
      deathTimer: 0,
      knockVx: 0,
      knockVy: 0,
      knockVz: 0,
      deathRollSign: idx % 2 === 0 ? 1 : -1,
    });
  });

  return agents;
}

export function killPedestrianByImpact(
  p: PedestrianAgent,
  pushX: number,
  pushZ: number,
  knockVx: number,
  knockVy: number,
  knockVz: number
): void {
  p.isDead = true;
  p.hp = 0;
  p.hostile = false;
  p.aggroTimer = 0;
  p.deathTimer = 26.0;
  p.hitFlash = 1.0;
  p.group.position.x = pushX;
  p.group.position.z = pushZ;
  p.knockVx = knockVx;
  p.knockVy = knockVy;
  p.knockVz = knockVz;
  p.torsoMat.color.setHex(0x881313);
}

export function updatePedestrians(
  agents: PedestrianAgent[],
  dt: number,
  elapsed: number,
  playerPos: THREE.Vector3,
  playerOnFoot: boolean,
  insideHouseId: string | null,
  onPlayerHit: (damage: number, fromX: number, fromZ: number) => void
): void {
  for (const p of agents) {
    // Handle truck-struck fatality flight arc & flat resting corpse before distant respawn
    if (p.isDead) {
      p.deathTimer = Math.max(0, p.deathTimer - dt);
      p.hitFlash = Math.max(0, p.hitFlash - dt * 3.5);
      p.group.position.x += p.knockVx * dt;
      p.group.position.z += p.knockVz * dt;
      p.knockVx = THREE.MathUtils.damp(p.knockVx, 0, 5.2, dt);
      p.knockVz = THREE.MathUtils.damp(p.knockVz, 0, 5.2, dt);
      p.knockVy -= 20.0 * dt;
      p.group.position.y += p.knockVy * dt;
      if (p.group.position.y <= 0.22) {
        p.group.position.y = 0.22;
        p.knockVy = 0;
      }
      p.group.rotation.x = THREE.MathUtils.damp(p.group.rotation.x, -Math.PI / 2, 11, dt);
      p.group.rotation.z = THREE.MathUtils.damp(p.group.rotation.z, p.deathRollSign * 0.28, 8, dt);
      p.torsoMat.color.setHex(p.hitFlash > 0.2 ? 0xffffff : 0x6b1414);
      p.leftLeg.rotation.x = 0.25;
      p.rightLeg.rotation.x = -0.3;
      p.leftArm.rotation.x = -0.8;
      p.rightArm.rotation.x = 0.55;

      if (p.deathTimer === 0) {
        // Respawn a fresh citizen cleanly at the far starting sidewalk (never popping under a truck!)
        p.isDead = false;
        p.hp = p.role === 'homeowner' ? 3 : 2;
        p.hostile = false;
        p.aggroTimer = 0;
        p.group.rotation.set(0, 0, 0);
        p.torsoMat.color.setHex(p.baseShirtColor);
        p.segmentIndex = 0;
        p.t = 0;
        p.group.position.copy(p.path[0]);
      }
      continue;
    }

    // Handle knocked-down respawn timer
    if (p.downTimer > 0) {
      p.downTimer = Math.max(0, p.downTimer - dt);
      p.group.rotation.x = THREE.MathUtils.damp(p.group.rotation.x, -Math.PI / 2, 10, dt);
      p.group.position.y = THREE.MathUtils.damp(p.group.position.y, 0.25, 10, dt);
      if (p.downTimer === 0) {
        p.hp = p.role === 'homeowner' ? 3 : 2;
        p.hostile = false;
        p.aggroTimer = 0;
        p.group.rotation.x = 0;
        if (p.role === 'homeowner') {
          p.group.position.copy(p.homePos);
        }
      }
      continue;
    }

    p.hitFlash = Math.max(0, p.hitFlash - dt * 5);
    p.attackCooldown = Math.max(0, p.attackCooldown - dt);

    // All NPCs (homeowners, bank guards, police, army, citizens) stay peaceful unless provoked by the player!
    if (p.aggroTimer > 0) {
      p.aggroTimer = Math.max(0, p.aggroTimer - dt);
      if (p.aggroTimer === 0) p.hostile = false;
    }
    void insideHouseId;

    // Visual shirt tint when angry or recently hit
    if (p.hitFlash > 0.1) {
      p.torsoMat.color.setHex(0xffffff);
    } else if (p.hostile) {
      p.torsoMat.color.setHex(0xe03226);
    } else {
      p.torsoMat.color.setHex(p.baseShirtColor);
    }

    if (p.hostile && playerOnFoot) {
      const dx = playerPos.x - p.group.position.x;
      const dz = playerPos.z - p.group.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 14 && p.role === 'citizen') {
        p.hostile = false;
        p.aggroTimer = 0;
      } else {
        const yaw = Math.atan2(dx, dz);
        let diff = yaw - p.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.group.rotation.y += diff * Math.min(dt * 10, 1);

        if (dist > 1.35) {
          const chaseSpd = p.role === 'homeowner' ? 3.5 : 3.9;
          p.group.position.x += (dx / Math.max(dist, 0.01)) * chaseSpd * dt;
          p.group.position.z += (dz / Math.max(dist, 0.01)) * chaseSpd * dt;
          const swing = Math.sin(elapsed * 12 + p.phaseOffset) * 0.65;
          p.leftLeg.rotation.x = swing;
          p.rightLeg.rotation.x = -swing;
          p.leftArm.rotation.x = -1.15;
          p.rightArm.rotation.x = -1.15;
        } else {
          // Punching attack!
          const punch = Math.sin(elapsed * 16 + p.phaseOffset) * 0.55;
          p.leftArm.rotation.x = -1.35 + punch;
          p.rightArm.rotation.x = -1.35 - punch;
          if (p.attackCooldown <= 0) {
            p.attackCooldown = 1.05;
            onPlayerHit(p.role === 'homeowner' ? 14 : 10, p.group.position.x, p.group.position.z);
          }
        }
        p.group.rotation.x = 0;
        continue;
      }
    }

    // Peaceful return / stroll
    if (p.role === 'homeowner') {
      const dx = p.homePos.x - p.group.position.x;
      const dz = p.homePos.z - p.group.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.35) {
        p.group.position.x += (dx / d) * 2.2 * dt;
        p.group.position.z += (dz / d) * 2.2 * dt;
        p.group.rotation.y = Math.atan2(dx, dz);
        const swing = Math.sin(elapsed * 6 + p.phaseOffset) * 0.42;
        p.leftLeg.rotation.x = swing;
        p.rightLeg.rotation.x = -swing;
      } else {
        p.leftLeg.rotation.x = THREE.MathUtils.damp(p.leftLeg.rotation.x, 0, 8, dt);
        p.rightLeg.rotation.x = THREE.MathUtils.damp(p.rightLeg.rotation.x, 0, 8, dt);
      }
      p.leftArm.rotation.x = THREE.MathUtils.damp(p.leftArm.rotation.x, 0, 8, dt);
      p.rightArm.rotation.x = THREE.MathUtils.damp(p.rightArm.rotation.x, 0, 8, dt);
      p.group.rotation.x = 0;
      continue;
    }

    const a = p.path[p.segmentIndex];
    const nextIdx = (p.segmentIndex + 1) % p.path.length;
    const b = p.path[nextIdx];
    const segLen = Math.max(a.distanceTo(b), 0.5);

    p.t += (p.speed * dt) / segLen;
    if (p.t >= 1) {
      p.t -= 1;
      p.segmentIndex = nextIdx;
    }

    const p0 = p.path[p.segmentIndex];
    const p1 = p.path[(p.segmentIndex + 1) % p.path.length];
    p.group.position.lerpVectors(p0, p1, p.t);

    const yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
    let diff = yaw - p.group.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    p.group.rotation.y += diff * Math.min(dt * 8, 1);

    const swing = Math.sin(elapsed * (5.2 + p.speed * 1.2) + p.phaseOffset) * 0.48;
    p.leftLeg.rotation.x = swing;
    p.rightLeg.rotation.x = -swing;
    p.leftArm.rotation.x = -swing * 0.9;
    p.rightArm.rotation.x = swing * 0.9;
    p.group.rotation.x = 0;
  }
}

export function disposePedestrians(agents: PedestrianAgent[]): void {
  agents.forEach((p) => {
    p.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  });
}
