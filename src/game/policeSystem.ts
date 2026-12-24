import * as THREE from 'three';

export interface PoliceOfficer {
  group: THREE.Group;
  torsoMat: THREE.MeshStandardMaterial;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  active: boolean;
  hp: number;
  downTimer: number;
  hitFlash: number;
  fireCooldown: number;
  arrestProgress: number;
  speed: number;
  phaseOffset: number;
}

export interface PoliceCruiser {
  group: THREE.Group;
  redLight: THREE.MeshStandardMaterial;
  blueLight: THREE.MeshStandardMaterial;
  active: boolean;
  yaw: number;
  speed: number;
}

export interface PoliceSystem {
  officers: PoliceOfficer[];
  cruiser: PoliceCruiser;
  wantedLevel: number; // 0..5 stars
  wantedTimer: number; // cools down when player evades trouble
  spawnOfficersNear: (playerX: number, playerZ: number, targetCount: number) => void;
  update: (
    dt: number,
    elapsed: number,
    playerX: number,
    playerY: number,
    playerZ: number,
    playerOnFoot: boolean,
    onPoliceShot: (ox: number, oy: number, oz: number, dirX: number, dirZ: number) => void,
    onArrested: () => void
  ) => void;
  resetWanted: () => void;
  dispose: () => void;
}

const POLICE_STATION_SPAWN_X = -32.5;
const POLICE_STATION_SPAWN_Z = 0;

export function createPoliceSystem(scene: THREE.Scene): PoliceSystem {
  const officers: PoliceOfficer[] = [];
  const uniformHex = 0x1a3860;
  const darkHex = 0x111a26;

  const torsoGeo = new THREE.BoxGeometry(0.45, 0.54, 0.25);
  const headGeo = new THREE.BoxGeometry(0.27, 0.28, 0.27);
  const capGeo = new THREE.BoxGeometry(0.32, 0.1, 0.34);
  const badgeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.04);
  const legGeo = new THREE.BoxGeometry(0.15, 0.68, 0.16);
  const armGeo = new THREE.BoxGeometry(0.12, 0.5, 0.12);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a782, roughness: 0.62 });
  const darkMat = new THREE.MeshStandardMaterial({ color: darkHex, roughness: 0.8 });
  const badgeMat = new THREE.MeshStandardMaterial({ color: 0xffd24a, roughness: 0.3, metalness: 0.85 });

  // Pool of 5 Police Officers spawned from Police Station / nearby streets when Wanted!
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    g.visible = false;

    const torsoMat = new THREE.MeshStandardMaterial({ color: uniformHex, roughness: 0.72 });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 1.06;
    torso.castShadow = true;
    g.add(torso);

    const badge = new THREE.Mesh(badgeGeo, badgeMat);
    badge.position.set(0.1, 1.15, 0.14);
    g.add(badge);

    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.49;
    head.castShadow = true;
    g.add(head);

    const cap = new THREE.Mesh(capGeo, darkMat);
    cap.position.set(0, 1.66, 0.03);
    g.add(cap);

    const leftLeg = new THREE.Mesh(legGeo, darkMat);
    leftLeg.position.set(-0.11, 0.42, 0);
    leftLeg.castShadow = true;
    g.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, darkMat);
    rightLeg.position.set(0.11, 0.42, 0);
    rightLeg.castShadow = true;
    g.add(rightLeg);

    const leftArm = new THREE.Mesh(armGeo, torsoMat);
    leftArm.position.set(-0.29, 1.05, 0);
    g.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, torsoMat);
    rightArm.position.set(0.29, 1.05, 0);
    g.add(rightArm);

    scene.add(g);
    officers.push({
      group: g,
      torsoMat,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      active: false,
      hp: 3,
      downTimer: 0,
      hitFlash: 0,
      fireCooldown: 1.4 + i * 0.35,
      arrestProgress: 0,
      speed: 5.2 + (i % 3) * 0.45,
      phaseOffset: i * 1.4,
    });
  }

  // Police Pursuit Cruiser with alternating Red/Blue siren bar
  const cGroup = new THREE.Group();
  cGroup.visible = false;
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xecf2f7, roughness: 0.42 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x162f4f, roughness: 0.48 });
  const redLight = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xff1e14,
    emissiveIntensity: 2.2,
  });
  const blueLight = new THREE.MeshStandardMaterial({
    color: 0x2b7fff,
    emissive: 0x1466ff,
    emissiveIntensity: 2.2,
  });
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.68, 4.3), whiteMat);
  cBody.position.y = 0.72;
  cBody.castShadow = true;
  cGroup.add(cBody);
  const cHood = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.7, 1.4), navyMat);
  cHood.position.set(0, 0.72, 1.25);
  cGroup.add(cHood);
  const cCabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.58, 2.05), navyMat);
  cCabin.position.set(0, 1.32, -0.15);
  cCabin.castShadow = true;
  cGroup.add(cCabin);
  const sRed = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.28), redLight);
  sRed.position.set(-0.34, 1.7, -0.15);
  cGroup.add(sRed);
  const sBlue = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.28), blueLight);
  sBlue.position.set(0.34, 1.7, -0.15);
  cGroup.add(sBlue);

  const wGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12);
  wGeo.rotateZ(Math.PI / 2);
  const wMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.9 });
  [
    [-1.02, 1.25],
    [1.02, 1.25],
    [-1.02, -1.25],
    [1.02, -1.25],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wGeo, wMat);
    w.position.set(wx, 0.38, wz);
    cGroup.add(w);
  });
  scene.add(cGroup);

  const cruiser: PoliceCruiser = {
    group: cGroup,
    redLight,
    blueLight,
    active: false,
    yaw: Math.PI / 2,
    speed: 0,
  };

  const sys: PoliceSystem = {
    officers,
    cruiser,
    wantedLevel: 0,
    wantedTimer: 0,

    spawnOfficersNear(playerX: number, playerZ: number, targetCount: number) {
      let activeCount = officers.filter((o) => o.active && o.downTimer <= 0).length;
      for (const o of officers) {
        if (activeCount >= targetCount) break;
        if (o.active) continue;
        // Spawn either near Police Station or ~26m from player so chase starts briskly!
        const ang = Math.random() * Math.PI * 2;
        const dist = 20 + Math.random() * 10;
        const useStation = Math.hypot(playerX - POLICE_STATION_SPAWN_X, playerZ - POLICE_STATION_SPAWN_Z) < 42;
        const sx = useStation
          ? POLICE_STATION_SPAWN_X + (Math.random() - 0.5) * 6
          : THREE.MathUtils.clamp(playerX + Math.cos(ang) * dist, -120, 120);
        const sz = useStation
          ? POLICE_STATION_SPAWN_Z + (Math.random() - 0.5) * 6
          : THREE.MathUtils.clamp(playerZ + Math.sin(ang) * dist, -120, 120);

        o.group.position.set(sx, 0.08, sz);
        o.group.rotation.x = 0;
        o.group.visible = true;
        o.active = true;
        o.hp = 3;
        o.downTimer = 0;
        o.arrestProgress = 0;
        o.fireCooldown = 1.2 + Math.random() * 0.9;
        activeCount++;
      }

      if (sys.wantedLevel >= 2 && !cruiser.active) {
        cruiser.active = true;
        cruiser.group.visible = true;
        cruiser.group.position.set(POLICE_STATION_SPAWN_X + 2, 0.05, POLICE_STATION_SPAWN_Z + 5);
        cruiser.yaw = Math.atan2(playerX - cruiser.group.position.x, playerZ - cruiser.group.position.z);
        cruiser.speed = 6;
      }
    },

    update(dt, elapsed, playerX, playerY, playerZ, playerOnFoot, onPoliceShot, onArrested) {
      if (sys.wantedLevel <= 0) {
        // Hide patrol units calmly when not wanted
        for (const o of officers) {
          o.active = false;
          o.group.visible = false;
          o.arrestProgress = 0;
        }
        cruiser.active = false;
        cruiser.group.visible = false;
        return;
      }

      // Cool down Wanted Level gradually if player flies high or escapes far away
      sys.wantedTimer -= dt;
      if (sys.wantedTimer <= 0) {
        sys.wantedLevel = Math.max(0, sys.wantedLevel - 1);
        sys.wantedTimer = sys.wantedLevel > 0 ? 12.0 : 0;
        if (sys.wantedLevel === 0) return;
      }

      // Keep active officer count matching Wanted Level
      const desiredOfficers = Math.min(officers.length, sys.wantedLevel + 1);
      sys.spawnOfficersNear(playerX, playerZ, desiredOfficers);

      // Update siren lightbar on pursuit cruiser
      const redOn = Math.sin(elapsed * 12) > 0;
      cruiser.redLight.emissiveIntensity = redOn ? 2.8 : 0.2;
      cruiser.blueLight.emissiveIntensity = redOn ? 0.2 : 2.8;

      if (cruiser.active) {
        const dx = playerX - cruiser.group.position.x;
        const dz = playerZ - cruiser.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 8.5 && playerY < 6) {
          const targetYaw = Math.atan2(dx, dz);
          let diff = targetYaw - cruiser.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          cruiser.yaw += diff * Math.min(dt * 3.0, 1);
          cruiser.speed = THREE.MathUtils.damp(cruiser.speed, 13.5, 2.5, dt);
          cruiser.group.position.x += Math.sin(cruiser.yaw) * cruiser.speed * dt;
          cruiser.group.position.z += Math.cos(cruiser.yaw) * cruiser.speed * dt;
          cruiser.group.rotation.y = cruiser.yaw;
        } else {
          cruiser.speed = THREE.MathUtils.damp(cruiser.speed, 0, 4.5, dt);
        }
      }

      // Active officers sprint toward player, shoot, and arrest if close!
      for (const o of officers) {
        if (!o.active) continue;
        if (o.downTimer > 0) {
          o.downTimer = Math.max(0, o.downTimer - dt);
          o.group.rotation.x = THREE.MathUtils.damp(o.group.rotation.x, -Math.PI / 2, 10, dt);
          o.group.position.y = THREE.MathUtils.damp(o.group.position.y, 0.25, 10, dt);
          if (o.downTimer === 0) {
            o.hp = 3;
            o.group.rotation.x = 0;
            o.group.position.y = 0.08;
            o.active = false;
            o.group.visible = false;
          }
          continue;
        }

        o.hitFlash = Math.max(0, o.hitFlash - dt * 5);
        o.torsoMat.color.setHex(o.hitFlash > 0.1 ? 0xffffff : uniformHex);

        const dx = playerX - o.group.position.x;
        const dz = playerZ - o.group.position.z;
        const dist = Math.hypot(dx, dz);

        if (playerY > 8) {
          // Player escaped airborne — officer stays patrolling below
          o.leftLeg.rotation.x = 0;
          o.rightLeg.rotation.x = 0;
          continue;
        }

        const yaw = Math.atan2(dx, dz);
        let diff = yaw - o.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        o.group.rotation.y += diff * Math.min(dt * 9, 1);

        if (dist > 1.75) {
          const chaseSpd = Math.min(o.speed + (sys.wantedLevel - 1) * 0.35, 7.0);
          o.group.position.x += (dx / Math.max(dist, 0.01)) * chaseSpd * dt;
          o.group.position.z += (dz / Math.max(dist, 0.01)) * chaseSpd * dt;
          const swing = Math.sin(elapsed * 13 + o.phaseOffset) * 0.65;
          o.leftLeg.rotation.x = swing;
          o.rightLeg.rotation.x = -swing;
          o.leftArm.rotation.x = -swing * 0.6;
          o.rightArm.rotation.x = -1.2; // holding pistol forward
          o.arrestProgress = Math.max(0, o.arrestProgress - dt * 0.8);
        } else if (playerOnFoot) {
          // Arresting player right up close!
          o.leftArm.rotation.x = -1.35;
          o.rightArm.rotation.x = -1.35;
          o.arrestProgress += dt;
          if (o.arrestProgress >= 1.1) {
            o.arrestProgress = 0;
            onArrested();
            return;
          }
        }

        // Fire warning/combat shots when within gunfight range
        o.fireCooldown -= dt;
        if (dist < 26 && dist > 3.2 && o.fireCooldown <= 0 && playerY < 6) {
          o.fireCooldown = Math.max(0.95, 2.1 - sys.wantedLevel * 0.22);
          const dirX = dx / Math.max(dist, 0.01);
          const dirZ = dz / Math.max(dist, 0.01);
          onPoliceShot(o.group.position.x, o.group.position.y + 1.35, o.group.position.z, dirX, dirZ);
        }
      }
    },

    resetWanted() {
      sys.wantedLevel = 0;
      sys.wantedTimer = 0;
      for (const o of officers) {
        o.active = false;
        o.group.visible = false;
        o.arrestProgress = 0;
        o.downTimer = 0;
        o.hp = 3;
      }
      cruiser.active = false;
      cruiser.group.visible = false;
    },

    dispose() {
      for (const o of officers) {
        o.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
      }
      cruiser.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };

  return sys;
}
