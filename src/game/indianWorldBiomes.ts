import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';

interface WildlifeAnimal {
  group: THREE.Group;
  kind: 'lion' | 'elephant' | 'horse' | 'cow' | 'dog';
  centerX: number;
  centerZ: number;
  radius: number;
  angle: number;
  speed: number;
  legRefs: THREE.Mesh[];
}

export interface BuiltIndianBiomes {
  group: THREE.Group;
  colliders: ColliderBox[];
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

export function detectIndianWorldRegion(x: number, z: number): string {
  if (x >= 30 && x <= 54 && z >= -104 && z <= -80) return 'INDIAN BANK · Vault';
  if (Math.abs(x) < 55 && Math.abs(z) < 55) return 'Metro Central · Downtown';
  if (z >= -86 && z <= -54 && Math.abs(x) < 35) return 'Army Base · Tactical Range';
  if (z >= 70 && z <= 115 && Math.abs(x) < 55) return 'Grand Railway Junction';
  if (x <= -65 && x >= -110 && z >= -26 && z <= 42) return 'Central Bus Terminal';
  if (x >= 64 && x <= 130 && z >= -70 && z <= 70) return 'International Airport';
  if (z < -165 && Math.abs(x) < 110) return 'Burj Skyscraper District';
  if (x < -175 && z >= -55 && z <= 75) return 'JCB Construction Zone';
  if (x < -120 && z > 110 && z < 235) return 'Green Village & Farms';
  if (x < -175 && z < -60) return 'Jaipur Desert Dunes';
  if (x > 165 && z > 110 && z < 250) return 'Goa Beach & River Coast';
  if (x > 165 && z < -110) return 'Royal Coast & Sail Hotel';
  if (x < -180 && z > 200) return 'Forest Wildlife Sanctuary';
  if (Math.abs(x) > 200 && Math.abs(z) > 200) return 'Outer Skyline District';
  if (Math.abs(x) > 135 || Math.abs(z) > 135) return 'Express Mega Highway';
  return 'Indian World Metro';
}

function makeBiomeSign(title: string, subtitle: string, bg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width / 2, 54);
  ctx.fillStyle = accent;
  ctx.font = '700 26px sans-serif';
  ctx.fillText(subtitle, c.width / 2, 108);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAnimal(
  kind: WildlifeAnimal['kind'],
  centerX: number,
  centerZ: number,
  radius: number,
  startAngle: number
): WildlifeAnimal {
  const group = new THREE.Group();
  const legRefs: THREE.Mesh[] = [];

  const bodyScale =
    kind === 'elephant' ? { l: 3.6, w: 1.85, h: 1.85, legH: 1.55, col: 0x7c8288 } :
    kind === 'lion' ? { l: 2.0, w: 0.85, h: 0.82, legH: 0.72, col: 0xc99640 } :
    kind === 'horse' ? { l: 2.25, w: 0.82, h: 0.9, legH: 1.05, col: 0x6e4326 } :
    kind === 'cow' ? { l: 2.1, w: 0.92, h: 0.95, legH: 0.85, col: 0xece9e2 } :
    { l: 1.05, w: 0.48, h: 0.48, legH: 0.42, col: 0xa66c3e };

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyScale.col, roughness: 0.82 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyScale.w, bodyScale.h, bodyScale.l), bodyMat);
  body.position.y = bodyScale.legH + bodyScale.h * 0.42;
  body.castShadow = true;
  group.add(body);

  // Head
  const headSize = bodyScale.w * (kind === 'elephant' ? 0.72 : 0.65);
  const head = new THREE.Mesh(new THREE.BoxGeometry(headSize, headSize, headSize * 1.1), bodyMat);
  head.position.set(0, bodyScale.legH + bodyScale.h * 0.72, bodyScale.l * 0.56);
  head.castShadow = true;
  group.add(head);

  if (kind === 'lion') {
    const mane = new THREE.Mesh(
      new THREE.BoxGeometry(headSize * 1.38, headSize * 1.38, headSize * 0.75),
      new THREE.MeshStandardMaterial({ color: 0x7a4818, roughness: 0.95 })
    );
    mane.position.set(0, bodyScale.legH + bodyScale.h * 0.72, bodyScale.l * 0.42);
    group.add(mane);
  } else if (kind === 'elephant') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.85, 8), bodyMat);
    trunk.position.set(0, bodyScale.legH + 0.75, bodyScale.l * 0.78);
    trunk.rotation.x = 0.28;
    group.add(trunk);
    [-0.85, 0.85].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 0.16), bodyMat);
      ear.position.set(ex, bodyScale.legH + bodyScale.h * 0.72, bodyScale.l * 0.45);
      group.add(ear);
    });
  } else if (kind === 'cow') {
    // Classic brown/black dairy spots
    const spot = new THREE.Mesh(
      new THREE.BoxGeometry(bodyScale.w + 0.04, 0.45, 0.75),
      new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.88 })
    );
    spot.position.set(0, bodyScale.legH + bodyScale.h * 0.5, 0.15);
    group.add(spot);
  }

  // 4 animated legs
  const legW = Math.max(0.14, bodyScale.w * 0.24);
  const legGeo = new THREE.BoxGeometry(legW, bodyScale.legH, legW);
  const offsets: [number, number][] = [
    [-bodyScale.w * 0.34, bodyScale.l * 0.34],
    [bodyScale.w * 0.34, bodyScale.l * 0.34],
    [-bodyScale.w * 0.34, -bodyScale.l * 0.34],
    [bodyScale.w * 0.34, -bodyScale.l * 0.34],
  ];
  offsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, bodyMat);
    leg.position.set(lx, bodyScale.legH * 0.5, lz);
    leg.castShadow = true;
    group.add(leg);
    legRefs.push(leg);
  });

  group.position.set(centerX + Math.cos(startAngle) * radius, 0.02, centerZ + Math.sin(startAngle) * radius);
  const speed = kind === 'horse' ? 0.55 : kind === 'dog' ? 0.65 : kind === 'elephant' ? 0.14 : 0.28;
  return { group, kind, centerX, centerZ, radius, angle: startAngle, speed, legRefs };
}

export function buildIndianWorldBiomes(): BuiltIndianBiomes {
  const group = new THREE.Group();
  group.name = 'IndianWorldBiomes';
  const colliders: ColliderBox[] = [];
  const animals: WildlifeAnimal[] = [];

  // =========================================================================
  // 1. JAIPUR DESERT DUNES (West/North-West sector)
  // =========================================================================
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xe3be78, roughness: 0.96 });
  const desertPad = new THREE.Mesh(new THREE.PlaneGeometry(180, 145), sandMat);
  desertPad.rotation.x = -Math.PI / 2;
  desertPad.position.set(-255, -0.05, -135);
  desertPad.receiveShadow = true;
  group.add(desertPad);

  // Rolling golden cacti & desert rocks
  const cactusMat = new THREE.MeshStandardMaterial({ color: 0x3b7a40, roughness: 0.88 });
  for (let i = 0; i < 16; i++) {
    const cx = -305 + (i % 4) * 32;
    const cz = -185 + Math.floor(i / 4) * 26;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 3.6, 8), cactusMat);
    stem.position.set(cx, 1.8, cz);
    stem.castShadow = true;
    group.add(stem);
  }

  // =========================================================================
  // 2. GOA BEACH & SHIMMERING RIVER COAST (South-East sector)
  // =========================================================================
  const riverWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x06245c,
    roughness: 0.14,
    metalness: 0.28,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.94,
  });
  const beachSand = new THREE.Mesh(new THREE.PlaneGeometry(150, 130), sandMat);
  beachSand.rotation.x = -Math.PI / 2;
  beachSand.position.set(245, -0.05, 165);
  beachSand.receiveShadow = true;
  group.add(beachSand);

  const riverChannel = new THREE.Mesh(new THREE.PlaneGeometry(120, 74), riverWaterMat);
  riverChannel.rotation.x = -Math.PI / 2;
  riverChannel.position.set(275, 0.04, 175);
  group.add(riverChannel);

  // Colorful Beach Umbrellas & Palm Trees along shoreline
  const umbrellaColors = [0xff4b3e, 0xffc83b, 0x2ec4b6, 0x3b82f6];
  for (let i = 0; i < 6; i++) {
    const ux = 200 + (i % 3) * 14;
    const uz = 148 + Math.floor(i / 3) * 26;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.1, 6), new THREE.MeshStandardMaterial({ color: 0x5c422c }));
    pole.position.set(ux, 1.55, uz);
    group.add(pole);
    const top = new THREE.Mesh(
      new THREE.ConeGeometry(2.6, 0.9, 10),
      new THREE.MeshStandardMaterial({ color: umbrellaColors[i % umbrellaColors.length], roughness: 0.72 })
    );
    top.position.set(ux, 3.1, uz);
    group.add(top);
  }

  // =========================================================================
  // 3. GREEN VILLAGE & FARMS (South-West sector: x = -225..-115, z = 120..220)
  // =========================================================================
  const farmGreenMat = new THREE.MeshStandardMaterial({ color: 0x76a346, roughness: 0.95 });
  const mudWallMat = new THREE.MeshStandardMaterial({ color: 0xd9a774, roughness: 0.92 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: 0xa67b42, roughness: 0.96 });

  const farmPlot = new THREE.Mesh(new THREE.PlaneGeometry(110, 92), farmGreenMat);
  farmPlot.rotation.x = -Math.PI / 2;
  farmPlot.position.set(-165, -0.04, 168);
  farmPlot.receiveShadow = true;
  group.add(farmPlot);

  // Cute traditional village huts
  [
    [-190, 145],
    [-150, 145],
    [-180, 192],
    [-135, 190],
  ].forEach(([hx, hz]) => {
    const hut = new THREE.Group();
    hut.position.set(hx, 0, hz);
    const walls = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 7.2), mudWallMat);
    walls.position.y = 2.1;
    walls.castShadow = true;
    hut.add(walls);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(6.0, 3.4, 4), thatchMat);
    roof.position.y = 5.8;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    hut.add(roof);
    group.add(hut);
    colliders.push({ minX: hx - 3.7, maxX: hx + 3.7, minZ: hz - 3.7, maxZ: hz + 3.7, height: 4.5 });
  });

  // Village Windmill
  const wm = new THREE.Group();
  wm.position.set(-208, 0, 185);
  const wmTower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, 14, 8), new THREE.MeshStandardMaterial({ color: 0xe6e0d4 }));
  wmTower.position.y = 7;
  wm.add(wmTower);
  const blades = new THREE.Group();
  blades.position.set(0, 13.5, 1.5);
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.2, 0.14), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    b.rotation.z = (i * Math.PI) / 2;
    b.position.set(Math.sin((i * Math.PI) / 2) * 3.1, Math.cos((i * Math.PI) / 2) * 3.1, 0);
    blades.add(b);
  }
  wm.add(blades);
  group.add(wm);

  // =========================================================================
  // 4. DOWNTOWN SHOPPING MALL, GRAND HOTEL & RESTAURANT
  // =========================================================================
  const mall = new THREE.Group();
  mall.position.set(0, 0, 138);
  const mallBody = new THREE.Mesh(
    new THREE.BoxGeometry(36, 13, 18),
    new THREE.MeshStandardMaterial({ color: 0xecf1f7, roughness: 0.38, metalness: 0.25 })
  );
  mallBody.position.y = 6.5;
  mallBody.castShadow = true;
  mall.add(mallBody);
  const mallSignTex = makeBiomeSign('ROYAL MALL', 'SHOPPING · FOOD · CLOTHES', '#3b1d5a', '#ffd24a');
  const mallSign = new THREE.Mesh(
    new THREE.BoxGeometry(16, 3.6, 0.3),
    new THREE.MeshStandardMaterial({ map: mallSignTex })
  );
  mallSign.position.set(0, 10.5, -9.2);
  mall.add(mallSign);
  group.add(mall);
  colliders.push({ minX: -18, maxX: 18, minZ: 129, maxZ: 147, height: 13 });

  const hotel = new THREE.Group();
  hotel.position.set(-88, 0, -95);
  const hotelBody = new THREE.Mesh(
    new THREE.BoxGeometry(22, 34, 18),
    new THREE.MeshPhysicalMaterial({ color: 0x2e5b88, roughness: 0.14, metalness: 0.58, clearcoat: 1 })
  );
  hotelBody.position.y = 17;
  hotelBody.castShadow = true;
  hotel.add(hotelBody);
  const hotelSignTex = makeBiomeSign('GRAND HOTEL', 'RESTAURANT · SUITES', '#852222', '#ffd24a');
  const hotelSign = new THREE.Mesh(
    new THREE.BoxGeometry(14, 3.2, 0.3),
    new THREE.MeshStandardMaterial({ map: hotelSignTex })
  );
  hotelSign.position.set(0, 30, 9.2);
  hotel.add(hotelSign);
  group.add(hotel);
  colliders.push({ minX: -99, maxX: -77, minZ: -104, maxZ: -86, height: 34 });

  // =========================================================================
  // 5. FOREST WILDLIFE SANCTUARY (Instanced Forest Trees + Animated Animals!)
  // =========================================================================
  const forestCenters: [number, number][] = [];
  for (let i = 0; i < 42; i++) {
    const fx = -280 + ((i * 37) % 130);
    const fz = 210 + ((i * 29) % 90);
    forestCenters.push([fx, fz]);
  }
  const fTrunkGeo = new THREE.CylinderGeometry(0.32, 0.48, 5.2, 7);
  const fTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.94 });
  const fCrownGeo = new THREE.ConeGeometry(2.8, 7.6, 7);
  const fCrownMat = new THREE.MeshStandardMaterial({ color: 0x2e6638, roughness: 0.9 });
  const fTrunks = new THREE.InstancedMesh(fTrunkGeo, fTrunkMat, forestCenters.length);
  const fCrowns = new THREE.InstancedMesh(fCrownGeo, fCrownMat, forestCenters.length);
  const dm = new THREE.Object3D();
  forestCenters.forEach(([fx, fz], i) => {
    const sc = 0.8 + (i % 5) * 0.14;
    dm.position.set(fx, 2.6 * sc, fz);
    dm.scale.setScalar(sc);
    dm.updateMatrix();
    fTrunks.setMatrixAt(i, dm.matrix);
    dm.position.set(fx, 7.6 * sc, fz);
    dm.scale.setScalar(sc);
    dm.updateMatrix();
    fCrowns.setMatrixAt(i, dm.matrix);
  });
  fTrunks.instanceMatrix.needsUpdate = true;
  fCrowns.instanceMatrix.needsUpdate = true;
  fTrunks.computeBoundingSphere();
  fCrowns.computeBoundingSphere();
  group.add(fTrunks);
  group.add(fCrowns);

  // Roaming 3D Wildlife: Lions, Elephants, Horses, Cows, and Friendly Dogs!
  const animalDefs: Array<[WildlifeAnimal['kind'], number, number, number, number]> = [
    ['lion', -220, 238, 18, 0.2],
    ['lion', -232, 250, 14, 2.4],
    ['elephant', -195, 228, 22, 1.0],
    ['elephant', -172, 244, 16, 3.8],
    ['horse', -142, 172, 16, 0.5],
    ['horse', -168, 152, 14, 2.9],
    ['cow', -156, 182, 12, 1.1],
    ['cow', -175, 168, 10, 4.1],
    ['dog', 12, 18, 10, 0.4], // cute dog strolling right near Downtown Plaza!
    ['dog', 38, 36, 8, 2.2], // guard dog near My Home!
  ];
  animalDefs.forEach(([kind, cx, cz, r, ang]) => {
    const a = createAnimal(kind, cx, cz, r, ang);
    group.add(a.group);
    animals.push(a);
  });

  const update = (dt: number, elapsed: number) => {
    // Windmill blades turning gently
    blades.rotation.z -= dt * 0.85;

    // Gentle shimmering river pulse
    riverWaterMat.opacity = 0.82 + Math.sin(elapsed * 2.2) * 0.06;

    // Roam all wildlife animals gracefully in organic circles
    for (const a of animals) {
      a.angle += a.speed * dt;
      const nx = a.centerX + Math.cos(a.angle) * a.radius;
      const nz = a.centerZ + Math.sin(a.angle) * a.radius;
      a.group.position.x = nx;
      a.group.position.z = nz;
      a.group.rotation.y = Math.atan2(-Math.sin(a.angle), Math.cos(a.angle));

      const swing = Math.sin(elapsed * (a.kind === 'elephant' ? 3.5 : 8.0) + a.angle) * 0.42;
      a.legRefs[0].rotation.x = swing;
      a.legRefs[1].rotation.x = -swing;
      a.legRefs[2].rotation.x = -swing;
      a.legRefs[3].rotation.x = swing;
    }
  };

  const dispose = () => {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };

  return { group, colliders, update, dispose };
}
