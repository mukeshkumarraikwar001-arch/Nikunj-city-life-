import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';
import {
  BORDER_REGIONS,
  EXTRA_TEN_CITIES,
  MILITARY_BASE,
  MOUNTAIN_TUNNEL,
  NIKUNJ_TOWER,
  POLICE_HQ,
  WATERFALL_LANDMARK,
} from './empireWorldLogic';
import { STADIUM_DEFS, buildHollowBuildingWallColliders } from './megaWorldLogic';

export interface BuiltEmpireWorld {
  group: THREE.Group;
  colliders: ColliderBox[];
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function makeLedBannerTex(text: string, sub: string, bg: string, fg: string, accent: string, w = 1024, h = 256): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.fillStyle = fg;
  ctx.font = `900 ${Math.round(h * 0.48)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h * 0.42);
  ctx.fillStyle = accent;
  ctx.font = `700 ${Math.round(h * 0.16)}px sans-serif`;
  ctx.fillText(sub, w / 2, h * 0.78);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildEmpireWorldExpansion(): BuiltEmpireWorld {
  const group = new THREE.Group();
  group.name = 'EmpireWorldExpansion';
  const colliders: ColliderBox[] = [];

  const dm = new THREE.Object3D();
  const cTmp = new THREE.Color();

  // =========================================================================
  // 1. UNBELIEVABLY TALL 240m NIKUNJ CITY MAIN SKYSCRAPER WITH GIANT LED BANNER
  // =========================================================================
  const tower = new THREE.Group();
  tower.name = 'NikunjCityTower';
  tower.position.set(NIKUNJ_TOWER.x, 0, NIKUNJ_TOWER.z);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a4b84,
    emissive: 0x0b2545,
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.72,
    clearcoat: 1.0,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf0b43c,
    emissive: 0x6b4706,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.82,
  });

  // 4 Setback Glass Tiers rising to 240m!
  const tiers = [
    { w: 38, d: 38, h: 72, y: 36 },
    { w: 30, d: 30, h: 68, y: 106 },
    { w: 22, d: 22, h: 58, y: 169 },
    { w: 16, d: 16, h: 42, y: 219 },
  ];
  tiers.forEach((tr) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(tr.w, tr.h, tr.d), glassMat);
    mesh.position.y = tr.y;
    tower.add(mesh);
    const band = new THREE.Mesh(new THREE.BoxGeometry(tr.w + 1.2, 2.2, tr.d + 1.2), goldTrimMat);
    band.position.y = tr.y + tr.h / 2 - 1.1;
    tower.add(band);
  });

  // Illuminated Spire + Blinking Aviation Beacon
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 2.2, 36, 8), goldTrimMat);
  spire.position.y = 258;
  tower.add(spire);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2b20 });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 10), beaconMat);
  beacon.position.y = 277;
  tower.add(beacon);

  // Giant 4-Sided Glowing LED Banner displaying "NIKUNJ CITY" visible from far across the map!
  const bannerTex = makeLedBannerTex(
    'NIKUNJ CITY',
    'INFINITE OPEN WORLD · 20 CITIES',
    '#09121e',
    '#ffe169',
    '#38bdf8',
    1024,
    256
  );
  const ledMat = new THREE.MeshBasicMaterial({ map: bannerTex });
  const bannerY = 205;
  const bSize = 46;
  const bHeight = 14;
  [
    { x: 0, z: 12.2, ry: 0 },
    { x: 0, z: -12.2, ry: Math.PI },
    { x: 12.2, z: 0, ry: Math.PI / 2 },
    { x: -12.2, z: 0, ry: -Math.PI / 2 },
  ].forEach((side) => {
    const led = new THREE.Mesh(new THREE.PlaneGeometry(bSize, bHeight), ledMat);
    led.position.set(side.x, bannerY, side.z);
    led.rotation.y = side.ry;
    tower.add(led);
  });
  group.add(tower);
  // Hollow Lobby Entry at bottom of Nikunj Tower (walk right in!)
  colliders.push(
    ...buildHollowBuildingWallColliders(
      { x: NIKUNJ_TOWER.x, z: NIKUNJ_TOWER.z, w: 38, d: 38, h: 72, facingDir: 1 },
      1.6,
      8.5
    )
  );

  // =========================================================================
  // 2. ENORMOUS POLICE HEADQUARTERS WITH ROOFTOP HELIPAD
  // =========================================================================
  const phq = new THREE.Group();
  phq.name = 'PoliceHQ';
  phq.position.set(POLICE_HQ.x, 0, POLICE_HQ.z);

  const phqBody = new THREE.Mesh(
    new THREE.BoxGeometry(POLICE_HQ.width, POLICE_HQ.height, POLICE_HQ.depth),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
  );
  phqBody.position.y = POLICE_HQ.height / 2;
  phq.add(phqBody);
  const phqStripe = new THREE.Mesh(
    new THREE.BoxGeometry(POLICE_HQ.width + 0.6, 2.2, POLICE_HQ.depth + 0.6),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 })
  );
  phqStripe.position.y = POLICE_HQ.height - 2.6;
  phq.add(phqStripe);

  // Painted Rooftop Helipad ('H' Circle)
  const padTex = makeLedBannerTex('H', 'POLICE HELIPAD', '#1f2937', '#facc15', '#ffffff', 256, 256);
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 0.35, 24),
    new THREE.MeshStandardMaterial({ map: padTex })
  );
  pad.position.set(0, POLICE_HQ.helipadY, 0);
  phq.add(pad);

  // Signboard over Police HQ
  const pSignTex = makeLedBannerTex('POLICE HQ', 'ROOFTOP HELIPAD · PATROL UNITS', '#0f172a', '#60a5fa', '#ef4444', 640, 140);
  const pSign = new THREE.Mesh(new THREE.BoxGeometry(28, 4.4, 0.8), new THREE.MeshStandardMaterial({ map: pSignTex }));
  pSign.position.set(0, POLICE_HQ.height + 2.8, POLICE_HQ.depth / 2 + 0.5);
  phq.add(pSign);

  // Parked Police Helicopter on rooftop helipad (visual landmark)
  const rHeli = new THREE.Group();
  rHeli.position.set(0, POLICE_HQ.helipadY + 1.1, 0);
  const hBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 5.2), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.35, metalness: 0.5 }));
  rHeli.add(hBody);
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 4.8), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
  hTail.position.set(0, 0.3, -4.4);
  rHeli.add(hTail);
  const rotorPivot = new THREE.Group();
  rotorPivot.position.set(0, 1.25, 0);
  rotorPivot.add(new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.1, 0.34), new THREE.MeshBasicMaterial({ color: 0x111827 })));
  rotorPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 9.6), new THREE.MeshBasicMaterial({ color: 0x111827 })));
  rHeli.add(rotorPivot);
  phq.add(rHeli);

  // Flashing Police Siren Light Bars on HQ corners
  const redSirenMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const blueSirenMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const rs = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), redSirenMat);
  rs.position.set(-POLICE_HQ.width / 2 + 2, POLICE_HQ.height + 1.2, POLICE_HQ.depth / 2 - 2);
  phq.add(rs);
  const bs = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), blueSirenMat);
  bs.position.set(POLICE_HQ.width / 2 - 2, POLICE_HQ.height + 1.2, POLICE_HQ.depth / 2 - 2);
  phq.add(bs);

  group.add(phq);
  colliders.push(
    ...buildHollowBuildingWallColliders(
      { x: POLICE_HQ.x, z: POLICE_HQ.z, w: POLICE_HQ.width, d: POLICE_HQ.depth, h: POLICE_HQ.height, facingDir: 1 },
      1.0,
      7.5
    )
  );

  // =========================================================================
  // 3. MASSIVE MILITARY BASE + 4 FICTIONAL BORDER OUTPOSTS
  // =========================================================================
  const milGroup = new THREE.Group();
  milGroup.name = 'MilitaryBase';
  milGroup.position.set(MILITARY_BASE.x, 0, MILITARY_BASE.z);

  const milPad = new THREE.Mesh(
    new THREE.BoxGeometry(MILITARY_BASE.width, 0.14, MILITARY_BASE.depth),
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.92 })
  );
  milPad.position.y = 0.04;
  milGroup.add(milPad);

  // Twin Military Aircraft Hangars
  [-32, 32].forEach((hx) => {
    const hangar = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 14, 28, 12, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x4d5d42, roughness: 0.78 })
    );
    hangar.rotation.z = Math.PI / 2;
    hangar.rotation.y = Math.PI / 2;
    hangar.position.set(hx, 0, -24);
    milGroup.add(hangar);
  });

  // Spinning Radar Dish Tower
  const radarTower = new THREE.Mesh(
    new THREE.BoxGeometry(6, 22, 6),
    new THREE.MeshStandardMaterial({ color: 0x57614e, roughness: 0.75 })
  );
  radarTower.position.set(0, 11, -30);
  milGroup.add(radarTower);
  const radarDish = new THREE.Mesh(
    new THREE.BoxGeometry(10, 3.2, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6 })
  );
  radarDish.position.set(0, 24, -30);
  milGroup.add(radarDish);

  // Parked Armored Tanks / Army Vehicles
  const armyGreen = new THREE.MeshStandardMaterial({ color: 0x3f4d36, roughness: 0.8 });
  [-36, -12, 12, 36].forEach((tx) => {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 7.6), armyGreen);
    hull.position.set(tx, 1.0, 20);
    milGroup.add(hull);
    const turret = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 3.2), armyGreen);
    turret.position.set(tx, 2.4, 20);
    milGroup.add(turret);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 5.4, 8), armyGreen);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(tx, 2.4, 24.5);
    milGroup.add(barrel);
  });

  const milSignTex = makeLedBannerTex('DEFENCE AIRBASE', 'ARMED FORCES · BORDER COMMAND', '#1c2419', '#facc15', '#4ade80', 640, 140);
  const milSign = new THREE.Mesh(new THREE.BoxGeometry(32, 4.6, 0.8), new THREE.MeshStandardMaterial({ map: milSignTex }));
  milSign.position.set(0, 9.5, MILITARY_BASE.depth / 2 - 2);
  milGroup.add(milSign);
  group.add(milGroup);

  // 4 Fictional Frontier Border Outposts
  BORDER_REGIONS.forEach((b) => {
    const bg = new THREE.Group();
    bg.position.set(b.centerX, 0, b.centerZ);
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(16, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.82 })
    );
    post.position.y = 5;
    bg.add(post);
    const towerPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.45, 22, 6),
      new THREE.MeshStandardMaterial({ color: 0x334155 })
    );
    towerPole.position.set(12, 11, 0);
    bg.add(towerPole);
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 3.6, 0.2),
      new THREE.MeshBasicMaterial({ color: b.flagColor })
    );
    flag.position.set(15.2, 20, 0);
    bg.add(flag);
    const tex = makeLedBannerTex(b.name.toUpperCase(), b.faction, '#0f172a', '#ffffff', b.accentHex, 640, 140);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(20, 3.8, 0.6), new THREE.MeshStandardMaterial({ map: tex }));
    sign.position.set(0, 13.5, 5.4);
    bg.add(sign);
    group.add(bg);
  });

  // =========================================================================
  // 4. CITIES 11 TO 20 (INSTANCED LINE-WISE SKYSCRAPERS, HOUSES + PITCHED ROOFS!)
  // =========================================================================
  const extraBuildings: Array<{ x: number; z: number; w: number; d: number; h: number; color: number; roofColor: number; isHouse: boolean; facingDir: 1 | -1 }> = [];
  const cityPadMat = new THREE.MeshStandardMaterial({ color: 0xbcb8ad, roughness: 0.92 });
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.9 });

  EXTRA_TEN_CITIES.forEach((city) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(city.width, 0.08, city.depth), cityPadMat);
    pad.position.set(city.centerX, -0.01, city.centerZ);
    group.add(pad);
    const rd1 = new THREE.Mesh(new THREE.BoxGeometry(city.width, 0.1, 13), roadMat);
    rd1.position.set(city.centerX, 0.0, city.centerZ);
    group.add(rd1);
    const rd2 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, city.depth), roadMat);
    rd2.position.set(city.centerX, 0.0, city.centerZ);
    group.add(rd2);

    // City Welcome Signboard
    const tex = makeLedBannerTex(`${city.index}. ${city.name.toUpperCase()}`, city.hindiName, '#0f172a', city.signHex, '#ffffff', 512, 128);
    const board = new THREE.Mesh(new THREE.BoxGeometry(18, 4.0, 0.7), new THREE.MeshStandardMaterial({ map: tex }));
    board.position.set(city.centerX, 6.2, city.centerZ + city.depth / 2 + 1.5);
    group.add(board);

    // Neat grid of 12 buildings per city (mix of skyscrapers, malls, and houses WITH pitched roofs!)
    const rowsZ = [-36, -18, 18, 36];
    const colsX = [-44, -22, 22, 44];
    rowsZ.forEach((rz, ri) => {
      colsX.forEach((cx, ci) => {
        const isHouse = ri >= 2;
        const h = isHouse ? 7.5 + ((ci + ri) % 2) * 3.0 : 18 + ((city.index + ci * 3 + ri * 5) % 4) * 11;
        const color = isHouse
          ? [0xefe3ce, 0xdce7ec, 0xecdcd4][(ci + ri) % 3]
          : city.accentColor;
        const bx = city.centerX + cx;
        const bz = city.centerZ + rz;
        const facingDir: 1 | -1 = rz < 0 ? 1 : -1;
        extraBuildings.push({
          x: bx,
          z: bz,
          w: 15,
          d: 12,
          h,
          color,
          roofColor: isHouse ? [0xb65438, 0x2c4f6e, 0x4b7d53][(ci + city.index) % 3] : 0x1e293b,
          isHouse,
          facingDir,
        });
        // Hollow walk-in wall colliders so player walks straight through EVERY front gate!
        colliders.push(
          ...buildHollowBuildingWallColliders(
            { x: bx, z: bz, w: 15, d: 12, h, facingDir },
            0.6,
            4.6
          )
        );
      });
    });
  });

  // Render all 160 buildings in Cities 11-20 using compact InstancedMesh batches (hollow walls = walk right in!)
  const wallGeo = new THREE.BoxGeometry(1, 1, 1);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.14 });
  const totalWalls = extraBuildings.length * 5;
  const wallInst = new THREE.InstancedMesh(wallGeo, wallMat, totalWalls);
  const roofHouses = extraBuildings.filter((b) => b.isHouse);
  const pitchedRoofGeo = new THREE.ConeGeometry(0.75, 1.0, 4);
  pitchedRoofGeo.rotateY(Math.PI / 4);
  const roofInst = new THREE.InstancedMesh(
    pitchedRoofGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.76 }),
    roofHouses.length
  );
  const flatRoofInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }),
    extraBuildings.length - roofHouses.length
  );

  let wi = 0;
  let rhi = 0;
  let rfi = 0;
  extraBuildings.forEach((b) => {
    const wt = 0.6;
    const gateW = 4.6;
    const sideSegW = (b.w - gateW) / 2;
    const facing = b.facingDir;
    const frontZ = b.z + facing * (b.d / 2 - wt / 2);
    const backZ = b.z - facing * (b.d / 2 - wt / 2);
    const segs: Array<[number, number, number, number]> = [
      [b.x, backZ, b.w, wt],
      [b.x - b.w / 2 + wt / 2, b.z, wt, b.d],
      [b.x + b.w / 2 - wt / 2, b.z, wt, b.d],
      [b.x - b.w / 2 + sideSegW / 2, frontZ, sideSegW, wt],
      [b.x + b.w / 2 - sideSegW / 2, frontZ, sideSegW, wt],
    ];
    cTmp.setHex(b.color);
    segs.forEach(([sx, sz, sw, sd]) => {
      dm.position.set(sx, b.h / 2, sz);
      dm.scale.set(sw, b.h, sd);
      dm.updateMatrix();
      wallInst.setMatrixAt(wi, dm.matrix);
      wallInst.setColorAt(wi, cTmp);
      wi++;
    });

    if (b.isHouse) {
      dm.position.set(b.x, b.h + 2.1, b.z);
      dm.scale.set(b.w * 1.08, 4.2, b.d * 1.08);
      dm.updateMatrix();
      roofInst.setMatrixAt(rhi, dm.matrix);
      cTmp.setHex(b.roofColor);
      roofInst.setColorAt(rhi, cTmp);
      rhi++;
    } else {
      dm.position.set(b.x, b.h + 0.45, b.z);
      dm.scale.set(b.w + 0.8, 0.9, b.d + 0.8);
      dm.updateMatrix();
      flatRoofInst.setMatrixAt(rfi++, dm.matrix);
    }
  });
  [wallInst, roofInst, flatRoofInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
  });

  // =========================================================================
  // 5. WATERFALL, HIGHWAY MOUNTAIN TUNNEL, PARKED CITY BUS & JCB EXCAVATOR
  // =========================================================================
  const cliff = new THREE.Mesh(
    new THREE.ConeGeometry(42, WATERFALL_LANDMARK.height + 16, 7),
    new THREE.MeshStandardMaterial({ color: 0x6b6f75, roughness: 0.95 })
  );
  cliff.position.set(WATERFALL_LANDMARK.x, (WATERFALL_LANDMARK.height + 16) / 2, WATERFALL_LANDMARK.z - 22);
  group.add(cliff);
  const fallMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 });
  const waterfall = new THREE.Mesh(new THREE.BoxGeometry(10, WATERFALL_LANDMARK.height, 1.8), fallMat);
  waterfall.position.set(WATERFALL_LANDMARK.x, WATERFALL_LANDMARK.height / 2, WATERFALL_LANDMARK.z - 2);
  group.add(waterfall);

  // Highland Highway Tunnel Arch on the 1000km South Expressway
  const tunnelArch = new THREE.Mesh(
    new THREE.CylinderGeometry(17.5, 17.5, MOUNTAIN_TUNNEL.length, 16, 1, true, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9, side: THREE.DoubleSide })
  );
  tunnelArch.rotation.z = Math.PI / 2;
  tunnelArch.position.set(MOUNTAIN_TUNNEL.x, 0, MOUNTAIN_TUNNEL.z);
  group.add(tunnelArch);

  // Parked Iconic City Bus & Yellow JCB Excavator outside Nikunj Super Car Showroom
  const busGroup = new THREE.Group();
  busGroup.position.set(192, 0.1, 14);
  busGroup.rotation.y = Math.PI / 2;
  const busBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.1, 11.4), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.38 }));
  busBody.position.y = 2.0;
  busGroup.add(busBody);
  const busGlass = new THREE.Mesh(new THREE.BoxGeometry(2.86, 1.15, 10.6), new THREE.MeshBasicMaterial({ color: 0x1e3a5f }));
  busGlass.position.y = 2.6;
  busGroup.add(busGlass);
  group.add(busGroup);

  const jcbGroup = new THREE.Group();
  jcbGroup.position.set(174, 0.1, 14);
  const jcbMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 });
  const jcbHull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 4.6), jcbMat);
  jcbHull.position.y = 1.4;
  jcbGroup.add(jcbHull);
  const jcbArm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 4.2), jcbMat);
  jcbArm.position.set(0, 2.5, 3.2);
  jcbArm.rotation.x = -0.35;
  jcbGroup.add(jcbArm);
  const bucket = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 1.1), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  bucket.position.set(0, 1.5, 5.2);
  jcbGroup.add(bucket);
  group.add(jcbGroup);

  // =========================================================================
  // 6. LIVE ANIMATED SPORTS MATCHES & CROWDS INSIDE ALL 4 STADIUMS!
  // =========================================================================
  const athletes: Array<{ mesh: THREE.Object3D; mode: 'football' | 'cricket' | 'running' | 'tennis'; cx: number; cz: number; phase: number; radius: number }> = [];
  const athleteGeo = new THREE.BoxGeometry(0.65, 1.85, 0.65);

  const fb = STADIUM_DEFS.find((s) => s.kind === 'football');
  if (fb) {
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(athleteGeo, new THREE.MeshBasicMaterial({ color: i < 5 ? 0xef4444 : 0x3b82f6 }));
      m.position.set(fb.centerX, 1.0, fb.centerZ);
      group.add(m);
      athletes.push({ mesh: m, mode: 'football', cx: fb.centerX, cz: fb.centerZ, phase: i * 0.8, radius: 14 + (i % 3) * 8 });
    }
  }
  const cr = STADIUM_DEFS.find((s) => s.kind === 'cricket');
  if (cr) {
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(athleteGeo, new THREE.MeshBasicMaterial({ color: i < 2 ? 0xfacc15 : 0xffffff }));
      m.position.set(cr.centerX, 1.0, cr.centerZ);
      group.add(m);
      athletes.push({ mesh: m, mode: 'cricket', cx: cr.centerX, cz: cr.centerZ, phase: i * 1.1, radius: 16 + (i % 2) * 14 });
    }
  }
  const rn = STADIUM_DEFS.find((s) => s.kind === 'running');
  if (rn) {
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(athleteGeo, new THREE.MeshBasicMaterial({ color: [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15][i % 4] }));
      m.position.set(rn.centerX, 1.0, rn.centerZ);
      group.add(m);
      athletes.push({ mesh: m, mode: 'running', cx: rn.centerX, cz: rn.centerZ, phase: i * 0.45, radius: 34 + (i % 4) * 2.5 });
    }
  }

  // Colorful Stadium Audience Crowd instanced around all 4 stadium rims!
  const crowdGeo = new THREE.BoxGeometry(0.95, 1.4, 0.95);
  const crowdMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const crowdCount = STADIUM_DEFS.length * 48;
  const crowdInst = new THREE.InstancedMesh(crowdGeo, crowdMat, crowdCount);
  const crowdPalette = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xf97316, 0xe879f9, 0xffffff];
  let ci = 0;
  STADIUM_DEFS.forEach((st) => {
    for (let k = 0; k < 48; k++) {
      const ang = (k / 48) * Math.PI * 2;
      dm.position.set(
        st.centerX + Math.cos(ang) * (st.width / 2 - 4),
        st.kind === 'cricket' ? 16.5 : 13.5,
        st.centerZ + Math.sin(ang) * (st.depth / 2 - 4)
      );
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      crowdInst.setMatrixAt(ci, dm.matrix);
      cTmp.setHex(crowdPalette[(k + ci) % crowdPalette.length]);
      crowdInst.setColorAt(ci, cTmp);
      ci++;
    }
  });
  crowdInst.instanceMatrix.needsUpdate = true;
  if (crowdInst.instanceColor) crowdInst.instanceColor.needsUpdate = true;
  crowdInst.computeBoundingSphere();
  group.add(crowdInst);

  const update = (dt: number, elapsed: number) => {
    // Blink Tower aviation beacon & Police HQ sirens
    beaconMat.color.setHex(Math.sin(elapsed * 5.0) > 0 ? 0xff2b20 : 0x550000);
    const sFlip = Math.sin(elapsed * 9.0) > 0;
    redSirenMat.color.setHex(sFlip ? 0xff2b20 : 0x450a0a);
    blueSirenMat.color.setHex(sFlip ? 0x1e3a8a : 0x38bdf8);

    // Spin Police rooftop helicopter rotor & Military radar dish
    rotorPivot.rotation.y += dt * 16;
    radarDish.rotation.y += dt * 1.4;

    // Gentle waterfall pulse shimmer
    fallMat.opacity = 0.68 + Math.sin(elapsed * 6.0) * 0.1;

    // Animate stadium matches & running race!
    for (const a of athletes) {
      if (a.mode === 'running') {
        const ang = elapsed * 0.95 + a.phase;
        a.mesh.position.set(
          a.cx + Math.cos(ang) * a.radius,
          1.0,
          a.cz + Math.sin(ang) * (a.radius * 0.62)
        );
      } else {
        const ang = elapsed * 0.55 + a.phase;
        a.mesh.position.set(
          a.cx + Math.cos(ang) * a.radius,
          1.0,
          a.cz + Math.sin(ang * 1.3) * (a.radius * 0.65)
        );
      }
    }
  };

  const dispose = () => {
    group.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh) {
        o.geometry.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  };

  return { group, colliders, update, dispose };
}
