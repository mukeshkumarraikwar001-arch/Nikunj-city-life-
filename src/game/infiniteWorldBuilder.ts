import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';
import { buildHollowBuildingWallColliders } from './megaWorldLogic';
import {
  HIGHWAY_COIN_ROUTES,
  MEGA_32_EXTRA_CITIES,
  ROADSIDE_STATIONS,
  SHOPKEEPER_NPCS,
} from './infiniteWorldLogic';

export interface InfiniteWorldBuild {
  group: THREE.Group;
  colliders: ColliderBox[];
  missionBeacon: THREE.Group;
  setMissionBeacon: (active: boolean, x?: number, z?: number, colorHex?: number) => void;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function makeSignTex(
  title: string,
  sub: string,
  bg: string,
  fg: string,
  accent: string,
  w = 512,
  h = 128
): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = fg;
  ctx.font = 'bold 40px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, w / 2, h * 0.48);
  ctx.fillStyle = accent;
  ctx.font = '600 22px "DM Sans", sans-serif';
  ctx.fillText(sub, w / 2, h * 0.8);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildInfiniteWorld(): InfiniteWorldBuild {
  const group = new THREE.Group();
  const colliders: ColliderBox[] = [];
  const dm = new THREE.Object3D();
  const cTmp = new THREE.Color();

  // =========================================================================
  // 1. ULTRA-LONG MULTI-LANE OUTER HIGHWAY NETWORK CONNECTING ALL 52 CITIES
  // =========================================================================
  const hwyMat = new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.88 });
  const laneMat = new THREE.MeshBasicMaterial({ color: 0xf4c542 });
  const hwSegments: Array<[number, number, number, number]> = [
    // Outer North Expressways (connecting North & Far North rows)
    [100, -1120, 3800, 26],
    [220, -1680, 3600, 24],
    // Outer South Expressways
    [100, 1140, 3800, 26],
    [220, 1680, 3600, 24],
    // Outer West & East Vertical Highways
    [-1480, 0, 26, 2800],
    [-1180, 0, 24, 3400],
    [1420, 0, 26, 2800],
    [1660, 0, 24, 3400],
    // Countryside Village Loop Highway
    [240, 900, 2400, 20],
    // Connecting cross links to Main City & Inner Ring
    [0, -1120, 22, 1100],
    [0, 1140, 22, 1000],
  ];
  hwSegments.forEach(([cx, cz, w, d]) => {
    const road = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), hwyMat);
    road.position.set(cx, 0.04, cz);
    group.add(road);
    // Dashed/center golden divider
    const isHoriz = w > d;
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(isHoriz ? w : 0.45, 0.16, isHoriz ? 0.45 : d),
      laneMat
    );
    line.position.set(cx, 0.05, cz);
    group.add(line);
  });

  // 2 Highway Flyover Overpass Arches on outer corridors
  const archMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 });
  [
    [1420, -40],
    [-1480, 40],
    [240, -1120],
    [240, 1140],
  ].forEach(([fx, fz]) => {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(58, 1.4, 18), archMat);
    deck.position.set(fx, 10.5, fz);
    group.add(deck);
    [-22, 22].forEach((ox) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(2.6, 10.5, 14), pillarMat);
      p.position.set(fx + ox, 5.25, fz);
      group.add(p);
    });
  });

  // =========================================================================
  // 2. 32 NEW HUGE CITIES (CITIES 21 TO 52 — TOTAL 52 CITIES!)
  // =========================================================================
  const cityBuildings: Array<{
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    color: number;
    roofColor: number;
    isHouse: boolean;
    facingDir: 1 | -1;
  }> = [];

  const padGeo = new THREE.BoxGeometry(1, 0.08, 1);
  const padMat = new THREE.MeshStandardMaterial({ color: 0xbbb6aa, roughness: 0.94 });
  const padInst = new THREE.InstancedMesh(padGeo, padMat, MEGA_32_EXTRA_CITIES.length);

  const lakeGeo = new THREE.CircleGeometry(14, 18);
  lakeGeo.rotateX(-Math.PI / 2);
  const lakeMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.14,
    metalness: 0.35,
  });

  const stadiumRingGeo = new THREE.TorusGeometry(16, 2.4, 6, 18);
  stadiumRingGeo.rotateX(Math.PI / 2);
  const stadiumMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const turfMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });

  const factoryMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 });

  MEGA_32_EXTRA_CITIES.forEach((city, idx) => {
    dm.position.set(city.centerX, -0.01, city.centerZ);
    dm.scale.set(city.width, 1, city.depth);
    dm.rotation.set(0, 0, 0);
    dm.updateMatrix();
    padInst.setMatrixAt(idx, dm.matrix);

    // City Welcome Signboard
    const subLabel = city.isMegaCity ? `${city.hindiName} · MEGA CITY` : city.hindiName;
    const tex = makeSignTex(
      `${city.index}. ${city.name.toUpperCase()}`,
      subLabel,
      '#0e1620',
      city.signHex,
      '#f0b43c'
    );
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(city.isMegaCity ? 28 : 22, 5.2, 0.8),
      new THREE.MeshStandardMaterial({ map: tex })
    );
    sign.position.set(city.centerX, 7.6, city.centerZ + city.depth / 2 + 2);
    group.add(sign);

    // Neat city boulevard cross roads
    const rdH = new THREE.Mesh(new THREE.BoxGeometry(city.width, 0.12, 16), hwyMat);
    rdH.position.set(city.centerX, 0.01, city.centerZ);
    group.add(rdH);
    const rdV = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, city.depth), hwyMat);
    rdV.position.set(city.centerX, 0.01, city.centerZ);
    group.add(rdV);

    // Optional Lake / Park / Mini Stadium / Factory landmark inside each new city!
    if (city.hasLake) {
      const lake = new THREE.Mesh(lakeGeo, lakeMat);
      lake.position.set(city.centerX - city.width * 0.22, 0.08, city.centerZ + city.depth * 0.18);
      group.add(lake);
    }
    if (city.hasStadium) {
      const sg = new THREE.Group();
      sg.position.set(city.centerX + city.width * 0.22, 0, city.centerZ - city.depth * 0.22);
      const bowl = new THREE.Mesh(stadiumRingGeo, stadiumMat);
      bowl.position.y = 3.2;
      sg.add(bowl);
      const turf = new THREE.Mesh(new THREE.CircleGeometry(14.5, 16), turfMat);
      turf.rotation.x = -Math.PI / 2;
      turf.position.y = 0.12;
      sg.add(turf);
      group.add(sg);
    }
    if (city.hasFactory) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 26, 8), factoryMat);
      stack.position.set(city.centerX - city.width * 0.32, 13, city.centerZ - city.depth * 0.28);
      group.add(stack);
    }

    // Hollow walk-in buildings (mix of skyscrapers, malls, hotels, pitched-roof houses)
    const rowsZ = city.isMegaCity ? [-54, -26, 26, 54] : [-44, -22, 22, 44];
    const colsX = city.isMegaCity ? [-68, -32, 32, 68] : [-52, -24, 24, 52];
    const hScale = city.skylineHeightScale ?? 1.0;

    rowsZ.forEach((rz, ri) => {
      colsX.forEach((cx, ci) => {
        const bx = city.centerX + cx;
        const bz = city.centerZ + rz;
        // Skip overlap with city stadium/lake corner slots
        if (city.hasStadium && ci === 3 && ri === 0) return;
        const isHouse = ri >= 2 && ci !== 1;
        const baseH = isHouse
          ? 8.5 + ((ci + ri) % 2) * 3.5
          : (24 + ((city.index + ci * 7 + ri * 11) % 5) * 14) * hScale;
        const w = isHouse ? 16 : 20;
        const d = isHouse ? 13 : 16;
        const color = isHouse
          ? [0xf0e4d2, 0xdbe8f0, 0xefdcd3][(ci + ri) % 3]
          : ci % 2 === 0
            ? city.accentColor
            : 0x334155;
        const facingDir: 1 | -1 = rz < 0 ? 1 : -1;
        cityBuildings.push({
          x: bx,
          z: bz,
          w,
          d,
          h: baseH,
          color,
          roofColor: isHouse ? [0xb65438, 0x2c4f6e, 0x3f7a4d][(ci + city.index) % 3] : 0x1e293b,
          isHouse,
          facingDir,
        });
        colliders.push(
          ...buildHollowBuildingWallColliders({ x: bx, z: bz, w, d, h: baseH, facingDir }, 0.65, 5.2)
        );
      });
    });
  });
  padInst.instanceMatrix.needsUpdate = true;
  padInst.computeBoundingSphere();
  group.add(padInst);

  // Batch render all 480+ buildings across Cities 21–52 via compact InstancedMesh
  const wallInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.68, metalness: 0.16 }),
    cityBuildings.length * 5
  );
  const houses = cityBuildings.filter((b) => b.isHouse);
  const towers = cityBuildings.filter((b) => !b.isHouse);

  const pitchedRoofGeo = new THREE.ConeGeometry(0.75, 1, 4);
  pitchedRoofGeo.rotateY(Math.PI / 4);
  const roofInst = new THREE.InstancedMesh(
    pitchedRoofGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 }),
    houses.length
  );
  const flatCapInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 }),
    towers.length
  );
  const glowBandInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc }),
    towers.length
  );

  let wi = 0;
  let hi = 0;
  let ti = 0;
  cityBuildings.forEach((b) => {
    const wt = 0.65;
    const gateW = 5.2;
    const sideW = (b.w - gateW) / 2;
    const fz = b.z + b.facingDir * (b.d / 2 - wt / 2);
    const bz = b.z - b.facingDir * (b.d / 2 - wt / 2);
    const segs: Array<[number, number, number, number]> = [
      [b.x, bz, b.w, wt],
      [b.x - b.w / 2 + wt / 2, b.z, wt, b.d],
      [b.x + b.w / 2 - wt / 2, b.z, wt, b.d],
      [b.x - b.w / 2 + sideW / 2, fz, sideW, wt],
      [b.x + b.w / 2 - sideW / 2, fz, sideW, wt],
    ];
    cTmp.setHex(b.color);
    segs.forEach(([sx, sz, sw, sd]) => {
      dm.position.set(sx, b.h / 2, sz);
      dm.scale.set(sw, b.h, sd);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      wallInst.setMatrixAt(wi, dm.matrix);
      wallInst.setColorAt(wi, cTmp);
      wi++;
    });

    if (b.isHouse) {
      dm.position.set(b.x, b.h + 2.3, b.z);
      dm.scale.set(b.w * 1.08, 4.6, b.d * 1.08);
      dm.updateMatrix();
      roofInst.setMatrixAt(hi, dm.matrix);
      cTmp.setHex(b.roofColor);
      roofInst.setColorAt(hi, cTmp);
      hi++;
    } else {
      dm.position.set(b.x, b.h + 0.6, b.z);
      dm.scale.set(b.w + 1.2, 1.2, b.d + 1.2);
      dm.updateMatrix();
      flatCapInst.setMatrixAt(ti, dm.matrix);
      // Glowing skyline crown band
      dm.position.set(b.x, b.h - 1.2, b.z);
      dm.scale.set(b.w + 0.4, 0.85, b.d + 0.4);
      dm.updateMatrix();
      glowBandInst.setMatrixAt(ti, dm.matrix);
      ti++;
    }
  });
  [wallInst, roofInst, flatCapInst, glowBandInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
  });

  // =========================================================================
  // 3. ROADSIDE PETROL PUMPS, HIGHWAY RESTAURANTS & TRANSPORT DEPOTS
  // =========================================================================
  ROADSIDE_STATIONS.forEach((st) => {
    const sg = new THREE.Group();
    sg.position.set(st.x, 0, st.z);
    sg.rotation.y = st.rotationY;

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.25, 18),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
    );
    base.position.y = 0.08;
    sg.add(base);

    const canopyColor =
      st.kind === 'petrol_pump' ? 0x16a34a : st.kind === 'restaurant' ? 0xea580c : 0xeab308;
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(20, 1.2, 12),
      new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.42 })
    );
    canopy.position.set(0, 6.4, 0);
    sg.add(canopy);

    [-7.5, 7.5].forEach((px) => {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 6.2, 1.1),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
      );
      col.position.set(px, 3.1, 0);
      sg.add(col);
    });

    if (st.kind === 'petrol_pump') {
      [-3.5, 3.5].forEach((fx) => {
        const pump = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 2.2, 0.9),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
        );
        pump.position.set(fx, 1.1, 0);
        sg.add(pump);
      });
    } else {
      const shop = new THREE.Mesh(
        new THREE.BoxGeometry(14, 5.2, 8),
        new THREE.MeshStandardMaterial({ color: 0xf5f0e4, roughness: 0.72 })
      );
      shop.position.set(0, 2.6, -3);
      sg.add(shop);
    }

    const tex = makeSignTex(
      st.name.toUpperCase(),
      st.kind.replace('_', ' ').toUpperCase(),
      '#0f172a',
      '#ffffff',
      st.accentHex
    );
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(16, 2.8, 0.5),
      new THREE.MeshStandardMaterial({ map: tex })
    );
    board.position.set(0, 8.6, 6.0);
    sg.add(board);
    group.add(sg);
  });

  // Highway Coin Route Signboards outside cities
  HIGHWAY_COIN_ROUTES.forEach((rt) => {
    const start = rt.points[0];
    const tex = makeSignTex(
      rt.name.toUpperCase(),
      'HIGHWAY COINS ZONE',
      '#111827',
      '#facc15',
      '#4ade80'
    );
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(16, 3.6, 0.5),
      new THREE.MeshStandardMaterial({ map: tex })
    );
    board.position.set(start.x, 7.2, start.z + 16);
    group.add(board);
  });

  // =========================================================================
  // 4. 12 INTERACTIVE SHOPKEEPER NPCs WITH FLOATING MISSION BEACONS (!)
  // =========================================================================
  const floatingMarkers: THREE.Object3D[] = [];
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdba984, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

  SHOPKEEPER_NPCS.forEach((sk) => {
    const ng = new THREE.Group();
    ng.position.set(sk.x, 0, sk.z);

    // Legs, torso, head
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.3), pantsMat);
    legs.position.y = 0.41;
    ng.add(legs);
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.72, 0.34),
      new THREE.MeshStandardMaterial({ color: sk.shirtColor, roughness: 0.65 })
    );
    torso.position.y = 1.18;
    ng.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skinMat);
    head.position.y = 1.78;
    ng.add(head);

    // Glowing floor ring indicating interactive mission shopkeeper
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.48, 24),
      new THREE.MeshBasicMaterial({ color: sk.accentHex, side: THREE.DoubleSide })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.08;
    ng.add(floorRing);

    // Floating spinning diamond/badge above head so players spot every mission shopkeeper!
    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      new THREE.MeshBasicMaterial({ color: sk.accentHex })
    );
    diamond.position.y = 2.85;
    ng.add(diamond);
    floatingMarkers.push(diamond);

    group.add(ng);
  });

  // =========================================================================
  // 5. ACTIVE MISSION OBJECTIVE SKYBEAM BEACON
  // =========================================================================
  const missionBeacon = new THREE.Group();
  missionBeacon.visible = false;
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.4, 210, 16, 1, true), beamMat);
  beam.position.y = 105;
  missionBeacon.add(beam);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
  const targetRing = new THREE.Mesh(new THREE.RingGeometry(4.2, 6.0, 32), ringMat);
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.position.y = 0.28;
  missionBeacon.add(targetRing);
  group.add(missionBeacon);

  const setMissionBeacon = (active: boolean, x = 0, z = 0, colorHex = 0xfacc15) => {
    missionBeacon.visible = active;
    if (active) {
      missionBeacon.position.set(x, 0, z);
      beamMat.color.setHex(colorHex);
      ringMat.color.setHex(colorHex);
    }
  };

  const update = (dt: number, elapsed: number) => {
    for (let i = 0; i < floatingMarkers.length; i++) {
      const m = floatingMarkers[i];
      m.rotation.y += dt * 2.1;
      m.position.y = 2.85 + Math.sin(elapsed * 3.0 + i) * 0.22;
    }
    if (missionBeacon.visible) {
      const s = 1 + Math.sin(elapsed * 4.5) * 0.14;
      targetRing.scale.set(s, s, 1);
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

  return { group, colliders, missionBeacon, setMissionBeacon, update, dispose };
}
