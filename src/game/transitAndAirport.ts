import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';
import type { EnterableHouse } from './enterableHouses';
import type { CityTexturePack } from './textures';

export interface AnimatedTrain {
  group: THREE.Group;
  x: number;
  speed: number;
  stopTimer: number;
  hasStopped: boolean;
  headlightMat: THREE.MeshBasicMaterial;
}

export interface AnimatedBus {
  group: THREE.Group;
  z: number;
  dir: 1 | -1;
  pauseTimer: number;
}

export interface BuiltTransitWorld {
  group: THREE.Group;
  colliders: ColliderBox[];
  enterableBuildings: EnterableHouse[];
  train: AnimatedTrain;
  shuttleBus: AnimatedBus;
  radarDish: THREE.Group;
  towerBeaconMat: THREE.MeshBasicMaterial;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function makeBannerTex(
  title: string,
  subtitle: string,
  bg: string,
  fg: string,
  accent: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 176;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.fillStyle = fg;
  ctx.font = '800 62px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width / 2, subtitle ? 68 : 88);
  if (subtitle) {
    ctx.fillStyle = accent;
    ctx.font = '700 28px sans-serif';
    ctx.fillText(subtitle, c.width / 2, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function addSign(
  parent: THREE.Group,
  tex: THREE.CanvasTexture,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  rotY = 0
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.22),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.14 })
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  parent.add(mesh);
}

function buildCityBusMesh(bodyColor: number, stripeColor: number): THREE.Group {
  const bus = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.42, metalness: 0.22 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.48, metalness: 0.18 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x2a455a, roughness: 0.08, metalness: 0.55, clearcoat: 1 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.9 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.5 });

  // Lower chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.55, 9.4), bodyMat);
  chassis.position.y = 1.32;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bus.add(chassis);

  // Mid stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.34, 9.45), stripeMat);
  stripe.position.y = 1.25;
  bus.add(stripe);

  // Upper glass cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.05, 9.0), glassMat);
  cabin.position.y = 2.55;
  cabin.castShadow = true;
  bus.add(cabin);

  // Roof + AC pods
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.22, 9.3), whiteMat);
  roof.position.y = 3.16;
  roof.castShadow = true;
  bus.add(roof);
  [-1.9, 1.8].forEach((az) => {
    const ac = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 1.7), whiteMat);
    ac.position.set(0, 3.4, az);
    bus.add(ac);
  });

  // Headlights & taillights
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff5c0 });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
  [-0.95, 0.95].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.08), hlMat);
    hl.position.set(hx, 0.92, 4.72);
    bus.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.08), tlMat);
    tl.position.set(hx, 0.92, -4.72);
    bus.add(tl);
  });

  // 4 Wheels
  const wGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.34, 14);
  wGeo.rotateZ(Math.PI / 2);
  [
    [-1.36, 2.95],
    [1.36, 2.95],
    [-1.36, -2.95],
    [1.36, -2.95],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wGeo, wheelMat);
    w.position.set(wx, 0.56, wz);
    w.castShadow = true;
    bus.add(w);
  });

  return bus;
}

export function buildTransitAndAirport(_textures: CityTexturePack): BuiltTransitWorld {
  const group = new THREE.Group();
  group.name = 'TransitAndAirport';

  const colliders: ColliderBox[] = [];
  const enterableBuildings: EnterableHouse[] = [];

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xc9c3b8, roughness: 0.85 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x2a333e, roughness: 0.42, metalness: 0.72 });
  const lightSteelMat = new THREE.MeshStandardMaterial({ color: 0xd9e0e8, roughness: 0.4, metalness: 0.45 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x2e343b, roughness: 0.9 });
  const yellowSafetyMat = new THREE.MeshStandardMaterial({ color: 0xf0b830, roughness: 0.65 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x6ea8d0,
    roughness: 0.1,
    metalness: 0.42,
    transparent: true,
    opacity: 0.7,
  });

  // =========================================================================
  // 1. GRAND RAILWAY STATION (South District: x = -48..+48, z = 72..108)
  // =========================================================================
  const railGroup = new THREE.Group();
  railGroup.name = 'RailwayStation';

  // Gravel ballast bed running East-West across entire valley
  const ballast = new THREE.Mesh(
    new THREE.BoxGeometry(340, 0.24, 15),
    new THREE.MeshStandardMaterial({ color: 0x7a736a, roughness: 0.98 })
  );
  ballast.position.set(0, 0.02, 102.5);
  ballast.receiveShadow = true;
  railGroup.add(ballast);

  // Twin steel tracks (z = 99.5 main passenger track, z = 105.5 express track)
  const railSteelMat = new THREE.MeshStandardMaterial({ color: 0x9fa8b2, roughness: 0.32, metalness: 0.88 });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x5c412c, roughness: 0.94 });
  const sleeperGeo = new THREE.BoxGeometry(0.32, 0.14, 2.75);
  const sleeperCount = 170 * 2;
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const dummy = new THREE.Object3D();
  let sIdx = 0;
  [99.5, 105.5].forEach((tz) => {
    for (let x = -168; x <= 168; x += 2.0) {
      if (sIdx >= sleeperCount) break;
      dummy.position.set(x, 0.15, tz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      sleepers.setMatrixAt(sIdx++, dummy.matrix);
    }
    [-0.95, 0.95].forEach((off) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(340, 0.18, 0.14), railSteelMat);
      rail.position.set(0, 0.28, tz + off);
      railGroup.add(rail);
    });
  });
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.computeBoundingSphere();
  railGroup.add(sleepers);

  // Long Raised Passenger Platform (x = -48..+48, z = 88..96.8)
  const platform = new THREE.Mesh(new THREE.BoxGeometry(96, 1.05, 8.8), concreteMat);
  platform.position.set(0, 0.45, 92.4);
  platform.castShadow = true;
  platform.receiveShadow = true;
  railGroup.add(platform);

  // Yellow safety edge strip along track side
  const platEdge = new THREE.Mesh(new THREE.BoxGeometry(96, 0.08, 0.55), yellowSafetyMat);
  platEdge.position.set(0, 1.0, 96.45);
  railGroup.add(platEdge);

  // Sloped entry ramps at both ends + North center opening so walking on platform is effortless
  [-49.5, 49.5].forEach((rx) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 8.6), concreteMat);
    r.position.set(rx, 0.22, 92.4);
    r.rotation.z = rx < 0 ? 0.2 : -0.2;
    railGroup.add(r);
  });

  // Grand Platform Canopy Roof + Steel Pillars
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(88, 0.42, 7.6),
    new THREE.MeshStandardMaterial({ color: 0x264b73, roughness: 0.55, metalness: 0.35 })
  );
  canopy.position.set(0, 5.4, 92.2);
  canopy.castShadow = true;
  railGroup.add(canopy);

  for (let px = -40; px <= 40; px += 10) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 4.5, 8), darkSteelMat);
    pillar.position.set(px, 3.15, 92.2);
    pillar.castShadow = true;
    railGroup.add(pillar);

    // Waiting benches along platform
    if (px % 20 === 0) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 0.7), new THREE.MeshStandardMaterial({ color: 0x8a5b32, roughness: 0.8 }));
      bench.position.set(px + 4.5, 1.25, 90.8);
      railGroup.add(bench);
    }
  }

  // Overhead Pedestrian Footbridge spanning over tracks
  const bridgeY = 7.4;
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.45, 19.5), lightSteelMat);
  bridgeDeck.position.set(22, bridgeY, 102.0);
  bridgeDeck.castShadow = true;
  railGroup.add(bridgeDeck);
  [-2.6, 2.6].forEach((bx) => {
    const railSide = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.2, 19.5), darkSteelMat);
    railSide.position.set(22 + bx, bridgeY + 0.8, 102.0);
    railGroup.add(railSide);
  });
  [93.2, 111.0].forEach((bz) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(5.5, bridgeY, 0.8), darkSteelMat);
    leg.position.set(22, bridgeY / 2, bz);
    leg.castShadow = true;
    railGroup.add(leg);
  });

  // Grand Enterable Station Terminal Building (x: -22..+22, z: 75..88, facing North -Z toward city!)
  const stW = 44;
  const stD = 12.6;
  const stH = 9.2;
  const stCenterX = 0;
  const stCenterZ = 81.5;
  const stWallT = 0.6;
  const stDoorW = 5.2;
  const stWallMat = new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.76 });
  const stTrimMat = new THREE.MeshStandardMaterial({ color: 0x8c2f24, roughness: 0.6, metalness: 0.12 });

  const stGroup = new THREE.Group();
  stGroup.position.set(stCenterX, 0.08, stCenterZ);

  // Polished station floor
  const stFloor = new THREE.Mesh(
    new THREE.BoxGeometry(stW - 0.1, 0.16, stD - 0.1),
    new THREE.MeshStandardMaterial({ color: 0xd8cfc0, roughness: 0.55 })
  );
  stFloor.position.y = 0.08;
  stFloor.receiveShadow = true;
  stGroup.add(stFloor);

  // Left & Right walls
  const stLeft = new THREE.Mesh(new THREE.BoxGeometry(stWallT, stH, stD), stWallMat);
  stLeft.position.set(-stW / 2 + stWallT / 2, stH / 2, 0);
  stLeft.castShadow = true;
  stGroup.add(stLeft);

  const stRight = new THREE.Mesh(new THREE.BoxGeometry(stWallT, stH, stD), stWallMat);
  stRight.position.set(stW / 2 - stWallT / 2, stH / 2, 0);
  stRight.castShadow = true;
  stGroup.add(stRight);

  // Front (North, -Z) & Back (South, +Z, out to platform!) walls with wide auto-opening double doors
  const stSideW = (stW - stDoorW) / 2;
  const stFrontZ = -stD / 2 + stWallT / 2;
  const stBackZ = stD / 2 - stWallT / 2;

  [stFrontZ, stBackZ].forEach((wz) => {
    const wl = new THREE.Mesh(new THREE.BoxGeometry(stSideW, stH, stWallT), stWallMat);
    wl.position.set(-stW / 2 + stSideW / 2, stH / 2, wz);
    wl.castShadow = true;
    stGroup.add(wl);
    const wr = new THREE.Mesh(new THREE.BoxGeometry(stSideW, stH, stWallT), stWallMat);
    wr.position.set(stW / 2 - stSideW / 2, stH / 2, wz);
    wr.castShadow = true;
    stGroup.add(wr);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(stDoorW + 0.1, stH - 3.6, stWallT + 0.1), stTrimMat);
    lintel.position.set(0, 3.6 + (stH - 3.6) / 2, wz);
    stGroup.add(lintel);
  });

  // Auto-opening double glass doors on front (North) entrance
  const stLeafW = stDoorW / 2 - 0.05;
  const stDoorLeft = new THREE.Group();
  stDoorLeft.position.set(-stDoorW / 2, 0.14, stFrontZ);
  const stLeafL = new THREE.Mesh(new THREE.BoxGeometry(stLeafW, 3.45, 0.14), glassMat);
  stLeafL.position.set(stLeafW / 2, 1.72, 0);
  stDoorLeft.add(stLeafL);
  stGroup.add(stDoorLeft);

  const stDoorRight = new THREE.Group();
  stDoorRight.position.set(stDoorW / 2, 0.14, stFrontZ);
  const stLeafR = new THREE.Mesh(new THREE.BoxGeometry(stLeafW, 3.45, 0.14), glassMat);
  stLeafR.position.set(-stLeafW / 2, 1.72, 0);
  stDoorRight.add(stLeafR);
  stGroup.add(stDoorRight);

  // Ticket counters & waiting benches inside terminal hall
  [-11, 11].forEach((tx) => {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.25, 1.5), stTrimMat);
    desk.position.set(tx, 0.7, 2.2);
    stGroup.add(desk);
    const divider = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.4, 0.12), glassMat);
    divider.position.set(tx, 2.0, 1.55);
    stGroup.add(divider);
  });

  // Hideable Station Roof + Iconic Heritage Clock Tower Dome
  const stRoofGroup = new THREE.Group();
  const stRoof = new THREE.Mesh(new THREE.BoxGeometry(stW + 1.2, 0.9, stD + 1.2), stTrimMat);
  stRoof.position.y = stH + 0.35;
  stRoof.castShadow = true;
  stRoofGroup.add(stRoof);

  const clockTower = new THREE.Mesh(new THREE.BoxGeometry(7.2, 7.0, 6.2), stWallMat);
  clockTower.position.set(0, stH + 4.1, 0);
  clockTower.castShadow = true;
  stRoofGroup.add(clockTower);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(3.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    stTrimMat
  );
  dome.position.set(0, stH + 7.6, 0);
  stRoofGroup.add(dome);

  // Illuminated round clock faces on tower
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff8dc })
  );
  clockFace.position.set(0, stH + 5.2, -3.15);
  clockFace.rotation.y = Math.PI;
  stRoofGroup.add(clockFace);
  const clockFaceS = clockFace.clone();
  clockFaceS.position.set(0, stH + 5.2, 3.15);
  clockFaceS.rotation.y = 0;
  stRoofGroup.add(clockFaceS);
  stGroup.add(stRoofGroup);

  const stSignTex = makeBannerTex('RAILWAY STATION', 'CITY CENTRAL JUNCTION', '#7d2219', '#ffffff', '#ffd25a');
  addSign(stGroup, stSignTex, 15.0, 3.0, 0, 7.2, -stD / 2 - 0.16, Math.PI);
  addSign(stGroup, stSignTex, 15.0, 3.0, 0, 7.2, stD / 2 + 0.16, 0);

  railGroup.add(stGroup);

  // Station hollow wall colliders (open North & South doors!)
  colliders.push({ minX: stCenterX - stW / 2, maxX: stCenterX - stW / 2 + stWallT, minZ: stCenterZ - stD / 2, maxZ: stCenterZ + stD / 2, height: stH });
  colliders.push({ minX: stCenterX + stW / 2 - stWallT, maxX: stCenterX + stW / 2, minZ: stCenterZ - stD / 2, maxZ: stCenterZ + stD / 2, height: stH });
  [stCenterZ - stD / 2 + stWallT / 2, stCenterZ + stD / 2 - stWallT / 2].forEach((cz) => {
    colliders.push({ minX: stCenterX - stW / 2, maxX: -stDoorW / 2, minZ: cz - 0.35, maxZ: cz + 0.35, height: stH });
    colliders.push({ minX: stDoorW / 2, maxX: stCenterX + stW / 2, minZ: cz - 0.35, maxZ: cz + 0.35, height: stH });
  });

  enterableBuildings.push({
    id: 'railway_station',
    name: 'Railway Station',
    centerX: stCenterX,
    centerZ: stCenterZ,
    width: stW,
    depth: stD,
    doorDir: 'north',
    isPlayerHome: true, // peaceful station hall (no hostile guard)
    roofGroup: stRoofGroup,
    door: {
      doorWorldPos: new THREE.Vector3(stCenterX, 0.2, stCenterZ - stD / 2),
      leftPivot: stDoorLeft,
      rightPivot: stDoorRight,
      openAmount: 0,
      openAngle: Math.PI * 0.52,
      hingeAxis: 'y',
    },
    insideBounds: {
      minX: stCenterX - stW / 2 + 0.6,
      maxX: stCenterX + stW / 2 - 0.6,
      minZ: stCenterZ - stD / 2 + 0.5,
      maxZ: stCenterZ + stD / 2 - 0.5,
    },
    interiorNpcSpawn: new THREE.Vector3(0, 0.2, stCenterZ),
  });

  // Tunnel portals at East & West ends of tracks (near mountains)
  [-150, 150].forEach((tx) => {
    const portal = new THREE.Mesh(
      new THREE.BoxGeometry(8, 12, 20),
      new THREE.MeshStandardMaterial({ color: 0x45494f, roughness: 0.92 })
    );
    portal.position.set(tx, 5.5, 102.5);
    railGroup.add(portal);
    const hole = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 6.2, 13.5),
      new THREE.MeshBasicMaterial({ color: 0x0b0e13 })
    );
    hole.position.set(tx, 3.1, 102.5);
    railGroup.add(hole);
  });

  // Animated Express Train (locomotive + 4 sleek blue/silver coaches)
  const trainGroup = new THREE.Group();
  const trainBlue = new THREE.MeshStandardMaterial({ color: 0x1e4d8c, roughness: 0.36, metalness: 0.42 });
  const trainSilver = new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.3, metalness: 0.6 });
  const trainRed = new THREE.MeshStandardMaterial({ color: 0xc9302c, roughness: 0.4, metalness: 0.3 });
  const trainWinMat = new THREE.MeshBasicMaterial({ color: 0xfff0b5 });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Engine Locomotive at front (+X)
  const loco = new THREE.Group();
  loco.position.set(22, 0.45, 0);
  const locoBody = new THREE.Mesh(new THREE.BoxGeometry(12.5, 3.7, 3.15), trainRed);
  locoBody.position.y = 2.05;
  locoBody.castShadow = true;
  loco.add(locoBody);
  const locoNose = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.3, 3.05), trainBlue);
  locoNose.position.set(6.8, 1.35, 0);
  loco.add(locoNose);
  const locoCabWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.2, 2.6), trainWinMat);
  locoCabWin.position.set(6.28, 2.9, 0);
  loco.add(locoCabWin);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), headlightMat);
  hl.position.set(8.0, 1.7, 0);
  loco.add(hl);
  trainGroup.add(loco);

  // 4 Passenger Coaches trailing behind (-X)
  for (let i = 0; i < 4; i++) {
    const coach = new THREE.Group();
    coach.position.set(8.2 - i * 13.6, 0.45, 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(12.6, 3.45, 3.05), i % 2 === 0 ? trainBlue : trainSilver);
    body.position.y = 1.95;
    body.castShadow = true;
    coach.add(body);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(12.66, 0.42, 3.12), trainRed);
    stripe.position.y = 1.2;
    coach.add(stripe);
    for (let wx = -4.8; wx <= 4.8; wx += 2.4) {
      const wSide = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 3.14), trainWinMat);
      wSide.position.set(wx, 2.45, 0);
      coach.add(wSide);
    }
    trainGroup.add(coach);
  }
  trainGroup.position.set(-40, 0, 99.5);
  railGroup.add(trainGroup);
  group.add(railGroup);

  const train: AnimatedTrain = {
    group: trainGroup,
    x: -40,
    speed: 22,
    stopTimer: 0,
    hasStopped: false,
    headlightMat,
  };

  // =========================================================================
  // 2. CITY BUS STAND (West District: x = -96..-64, z = -22..+38)
  // =========================================================================
  const busStand = new THREE.Group();
  busStand.name = 'CityBusStand';

  const bsLot = new THREE.Mesh(new THREE.BoxGeometry(36, 0.14, 60), asphaltMat);
  bsLot.position.set(-84, 0.0, 8);
  bsLot.receiveShadow = true;
  busStand.add(bsLot);

  // Raised passenger platform along West side of lot
  const bsPlatform = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.55, 50), concreteMat);
  bsPlatform.position.set(-96.5, 0.25, 8);
  bsPlatform.receiveShadow = true;
  busStand.add(bsPlatform);

  // Curved steel shelter roof over bus stand bays
  const bsRoof = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 0.4, 48),
    new THREE.MeshStandardMaterial({ color: 0x1d5f66, roughness: 0.45, metalness: 0.35 })
  );
  bsRoof.position.set(-94.5, 4.9, 8);
  bsRoof.castShadow = true;
  busStand.add(bsRoof);

  for (let bz = -14; bz <= 30; bz += 11) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.6, 8), darkSteelMat);
    col.position.set(-97.5, 2.5, bz);
    col.castShadow = true;
    busStand.add(col);
  }

  // Bus Stand main signboard
  const bsSignTex = makeBannerTex('BUS STAND', 'INTERCITY TERMINAL', '#0d474d', '#ffffff', '#ffcb3c');
  addSign(busStand, bsSignTex, 15.0, 3.0, -87.4, 6.2, 8, Math.PI / 2);

  // Entry gate arch facing East road
  const archLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.2, 1.1), darkSteelMat);
  archLeft.position.set(-66.5, 3.1, 20);
  busStand.add(archLeft);
  const archRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.2, 1.1), darkSteelMat);
  archRight.position.set(-66.5, 3.1, 32);
  busStand.add(archRight);
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.3, 13.4), new THREE.MeshStandardMaterial({ color: 0x0d474d, roughness: 0.5 }));
  archTop.position.set(-66.5, 6.2, 26);
  busStand.add(archTop);

  // 3 Parked colorful City Buses in angled bays
  const parkedBuses: Array<[number, number, number, number, number]> = [
    [-85, -10, Math.PI / 2 - 0.25, 0xf2b705, 0x1e4d8c],
    [-85, 2, Math.PI / 2 - 0.25, 0xd93829, 0xf4efe6],
    [-85, 14, Math.PI / 2 - 0.25, 0x2a8f54, 0xffe066],
  ];
  parkedBuses.forEach(([bx, bz, rotY, colA, colB]) => {
    const b = buildCityBusMesh(colA, colB);
    b.position.set(bx, 0.08, bz);
    b.rotation.y = rotY;
    busStand.add(b);
  });

  // Animated Shuttle Bus cruising North-South along Bus Stand lane
  const shuttleMesh = buildCityBusMesh(0x286cb8, 0xffd25a);
  shuttleMesh.position.set(-72, 0.08, 30);
  busStand.add(shuttleMesh);
  const shuttleBus: AnimatedBus = {
    group: shuttleMesh,
    z: 30,
    dir: -1,
    pauseTimer: 0,
  };

  group.add(busStand);

  // Colliders for Bus Stand shelter wall
  colliders.push({ minX: -101.5, maxX: -92, minZ: -17, maxZ: 33, height: 5.5 });

  // =========================================================================
  // 3. INTERNATIONAL AIRPORT (East District: x = 64..122, z = -70..+70)
  // =========================================================================
  const airport = new THREE.Group();
  airport.name = 'CityAirport';

  // Concrete apron linking Runway (x = 72) to Terminal (x = 104)
  const airApron = new THREE.Mesh(new THREE.BoxGeometry(36, 0.14, 118), asphaltMat);
  airApron.position.set(92, -0.02, -4);
  airApron.receiveShadow = true;
  airport.add(airApron);

  // Grand Enterable Airport Terminal Building (x: 106..122, z: -28..+12, facing West -X toward runway!)
  const apW = 16;
  const apD = 40;
  const apH = 10.2;
  const apCX = 114;
  const apCZ = -8;
  const apWallT = 0.6;
  const apDoorW = 5.0;
  const apMat = new THREE.MeshStandardMaterial({ color: 0xecf1f7, roughness: 0.48, metalness: 0.25 });
  const apRoofMat = new THREE.MeshStandardMaterial({ color: 0x1f3652, roughness: 0.42, metalness: 0.55 });

  const apGroup = new THREE.Group();
  apGroup.position.set(apCX, 0.08, apCZ);

  const apFloor = new THREE.Mesh(
    new THREE.BoxGeometry(apW - 0.1, 0.16, apD - 0.1),
    new THREE.MeshStandardMaterial({ color: 0xd9e1ea, roughness: 0.42 })
  );
  apFloor.position.y = 0.08;
  apFloor.receiveShadow = true;
  apGroup.add(apFloor);

  // Back (East), North, South walls
  const apBack = new THREE.Mesh(new THREE.BoxGeometry(apWallT, apH, apD), apMat);
  apBack.position.set(apW / 2 - apWallT / 2, apH / 2, 0);
  apGroup.add(apBack);
  const apN = new THREE.Mesh(new THREE.BoxGeometry(apW, apH, apWallT), apMat);
  apN.position.set(0, apH / 2, -apD / 2 + apWallT / 2);
  apGroup.add(apN);
  const apS = new THREE.Mesh(new THREE.BoxGeometry(apW, apH, apWallT), apMat);
  apS.position.set(0, apH / 2, apD / 2 - apWallT / 2);
  apGroup.add(apS);

  // Front (West, -X) glass facade with wide automatic doors
  const apFrontX = -apW / 2 + apWallT / 2;
  const apSideZ = (apD - apDoorW) / 2;
  const apFN = new THREE.Mesh(new THREE.BoxGeometry(apWallT, apH, apSideZ), glassMat);
  apFN.position.set(apFrontX, apH / 2, -apD / 2 + apSideZ / 2);
  apGroup.add(apFN);
  const apFS = new THREE.Mesh(new THREE.BoxGeometry(apWallT, apH, apSideZ), glassMat);
  apFS.position.set(apFrontX, apH / 2, apD / 2 - apSideZ / 2);
  apGroup.add(apFS);
  const apLintel = new THREE.Mesh(new THREE.BoxGeometry(apWallT + 0.14, apH - 3.6, apDoorW + 0.1), apRoofMat);
  apLintel.position.set(apFrontX, 3.6 + (apH - 3.6) / 2, 0);
  apGroup.add(apLintel);

  // Auto-opening double glass doors on Airport Terminal
  const apLeafW = apDoorW / 2 - 0.05;
  const apDoorLeft = new THREE.Group();
  apDoorLeft.position.set(apFrontX, 0.14, -apDoorW / 2);
  const apLeafL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.45, apLeafW), glassMat);
  apLeafL.position.set(0, 1.72, apLeafW / 2);
  apDoorLeft.add(apLeafL);
  apGroup.add(apDoorLeft);

  const apDoorRight = new THREE.Group();
  apDoorRight.position.set(apFrontX, 0.14, apDoorW / 2);
  const apLeafR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.45, apLeafW), glassMat);
  apLeafR.position.set(0, 1.72, -apLeafW / 2);
  apDoorRight.add(apLeafR);
  apGroup.add(apDoorRight);

  // Check-in counters inside Airport Lounge
  [-11, 11].forEach((cz) => {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 7.2), apRoofMat);
    desk.position.set(3.2, 0.65, cz);
    apGroup.add(desk);
  });

  // Hideable Sleek Wave Roof
  const apRoofGroup = new THREE.Group();
  const apRoof = new THREE.Mesh(new THREE.BoxGeometry(apW + 2.4, 1.1, apD + 1.4), apRoofMat);
  apRoof.position.y = apH + 0.45;
  apRoof.castShadow = true;
  apRoofGroup.add(apRoof);
  apGroup.add(apRoofGroup);

  const apSignTex = makeBannerTex('CITY AIRPORT', 'INTL TERMINAL · GATE A1', '#142a44', '#ffffff', '#63c5ff');
  addSign(apGroup, apSignTex, 15.0, 3.0, -apW / 2 - 0.25, 8.1, 0, -Math.PI / 2);

  airport.add(apGroup);

  // Airport hollow wall colliders (open West door!)
  colliders.push({ minX: apCX + apW / 2 - apWallT, maxX: apCX + apW / 2, minZ: apCZ - apD / 2, maxZ: apCZ + apD / 2, height: apH });
  colliders.push({ minX: apCX - apW / 2, maxX: apCX + apW / 2, minZ: apCZ - apD / 2, maxZ: apCZ - apD / 2 + apWallT, height: apH });
  colliders.push({ minX: apCX - apW / 2, maxX: apCX + apW / 2, minZ: apCZ + apD / 2 - apWallT, maxZ: apCZ + apD / 2, height: apH });
  colliders.push({ minX: apCX - apW / 2, maxX: apCX - apW / 2 + apWallT, minZ: apCZ - apD / 2, maxZ: apCZ - apDoorW / 2, height: apH });
  colliders.push({ minX: apCX - apW / 2, maxX: apCX - apW / 2 + apWallT, minZ: apCZ + apDoorW / 2, maxZ: apCZ + apD / 2, height: apH });

  enterableBuildings.push({
    id: 'city_airport',
    name: 'City Airport',
    centerX: apCX,
    centerZ: apCZ,
    width: apW,
    depth: apD,
    doorDir: 'west',
    isPlayerHome: true,
    roofGroup: apRoofGroup,
    door: {
      doorWorldPos: new THREE.Vector3(apCX - apW / 2, 0.2, apCZ),
      leftPivot: apDoorLeft,
      rightPivot: apDoorRight,
      openAmount: 0,
      openAngle: Math.PI * 0.52,
      hingeAxis: 'y',
      invertSwing: true,
    },
    insideBounds: {
      minX: apCX - apW / 2 + 0.6,
      maxX: apCX + apW / 2 - 0.6,
      minZ: apCZ - apD / 2 + 0.6,
      maxZ: apCZ + apD / 2 - 0.6,
    },
    interiorNpcSpawn: new THREE.Vector3(apCX + 2, 0.2, apCZ),
  });

  // Tall Air Traffic Control (ATC) Tower at (110, 28)
  const atc = new THREE.Group();
  atc.position.set(110, 0, 28);
  const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 22, 8), apMat);
  atcShaft.position.y = 11;
  atcShaft.castShadow = true;
  atc.add(atcShaft);
  const atcDeck = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 3.3, 3.4, 8), apRoofMat);
  atcDeck.position.y = 22.8;
  atcDeck.castShadow = true;
  atc.add(atcDeck);
  const atcGlass = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.4, 3.1, 8), glassMat);
  atcGlass.position.y = 25.5;
  atc.add(atcGlass);
  const atcCap = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.2, 1.0, 8), apRoofMat);
  atcCap.position.y = 27.5;
  atc.add(atcCap);

  const radarDish = new THREE.Group();
  radarDish.position.set(0, 29.2, 0);
  const rMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 8), darkSteelMat);
  radarDish.add(rMast);
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.65, 0.35), lightSteelMat);
  rBar.position.y = 0.8;
  radarDish.add(rBar);
  atc.add(radarDish);

  const towerBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff2b2b });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), towerBeaconMat);
  beacon.position.y = 30.8;
  atc.add(beacon);
  airport.add(atc);
  colliders.push({ minX: 106.5, maxX: 113.5, minZ: 24.5, maxZ: 31.5, height: 28 });

  // Parked Commercial Passenger Airliner Jet on Airport Apron (x = 92, z = -10)
  const jet = new THREE.Group();
  jet.position.set(91, 2.35, -10);
  jet.rotation.y = Math.PI * 0.5;
  const jetWhite = new THREE.MeshStandardMaterial({ color: 0xf7f9fc, roughness: 0.28, metalness: 0.25 });
  const jetBlue = new THREE.MeshStandardMaterial({ color: 0x1653a3, roughness: 0.32, metalness: 0.38 });
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 22, 16), jetWhite);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.castShadow = true;
  jet.add(fuselage);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.75, 4.4, 16), jetWhite);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 13.2;
  jet.add(nose);
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.75, 4.8, 16), jetWhite);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.z = -13.4;
  jet.add(tailCone);
  const wings = new THREE.Mesh(new THREE.BoxGeometry(24, 0.32, 4.2), jetBlue);
  wings.position.set(0, -0.45, 0.5);
  wings.castShadow = true;
  jet.add(wings);
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 6.2, 4.2), jetBlue);
  tailFin.position.set(0, 3.2, -11.5);
  tailFin.castShadow = true;
  jet.add(tailFin);
  [-5.2, 5.2].forEach((ex) => {
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.78, 3.4, 12), lightSteelMat);
    engine.rotation.x = Math.PI / 2;
    engine.position.set(ex, -1.15, 1.6);
    jet.add(engine);
  });
  // Jet landing gear struts
  [
    [0, 9],
    [-2.4, -1.5],
    [2.4, -1.5],
  ].forEach(([gx, gz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 8), darkSteelMat);
    strut.position.set(gx, -1.3, gz);
    jet.add(strut);
  });
  airport.add(jet);

  // Aircraft Hangar (North-East apron)
  const hangar = new THREE.Group();
  hangar.position.set(106, 0, -48);
  const hangarShell = new THREE.Mesh(
    new THREE.CylinderGeometry(10.5, 10.5, 22, 16, 1, true, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x6c7a89, roughness: 0.55, metalness: 0.45, side: THREE.DoubleSide })
  );
  hangarShell.rotation.z = Math.PI / 2;
  hangarShell.castShadow = true;
  hangar.add(hangarShell);
  airport.add(hangar);

  group.add(airport);

  // Note: Climbable snow-capped mountains are built as smooth walkable heightfield meshes in dubaiExpansion.ts

  const update = (dt: number, elapsed: number) => {
    // 1. Express Train runs East-West, pauses gracefully at Railway Station (x = 0)
    if (train.stopTimer > 0) {
      train.stopTimer -= dt;
      train.speed = THREE.MathUtils.damp(train.speed, 0, 5, dt);
    } else {
      const distToStation = Math.abs(train.x);
      if (!train.hasStopped && distToStation < 4.5 && train.x > -5) {
        train.stopTimer = 5.5;
        train.hasStopped = true;
      } else {
        const targetSpd = !train.hasStopped && distToStation < 34 ? 10 : 25;
        train.speed = THREE.MathUtils.damp(train.speed, targetSpd, 2.2, dt);
      }
      train.x += train.speed * dt;
      if (train.x > 175) {
        train.x = -175;
        train.hasStopped = false;
      }
    }
    train.group.position.x = train.x;
    train.headlightMat.color.setHex(Math.sin(elapsed * 8) > -0.3 ? 0xffffff : 0xffe08a);

    // 2. City Shuttle Bus drives back and forth along Bus Stand avenue
    if (shuttleBus.pauseTimer > 0) {
      shuttleBus.pauseTimer -= dt;
    } else {
      shuttleBus.z += shuttleBus.dir * 8.5 * dt;
      if (shuttleBus.z <= -16 && shuttleBus.dir === -1) {
        shuttleBus.dir = 1;
        shuttleBus.pauseTimer = 3.2;
      } else if (shuttleBus.z >= 32 && shuttleBus.dir === 1) {
        shuttleBus.dir = -1;
        shuttleBus.pauseTimer = 3.2;
      }
    }
    shuttleBus.group.position.z = shuttleBus.z;
    shuttleBus.group.rotation.y = shuttleBus.dir === 1 ? 0 : Math.PI;

    // 3. Airport ATC Radar Dish spins smoothly + aviation beacon pulses
    radarDish.rotation.y += dt * 1.45;
    towerBeaconMat.color.setHex(Math.sin(elapsed * 5.2) > 0.25 ? 0xff2222 : 0x440a0a);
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

  return {
    group,
    colliders,
    enterableBuildings,
    train,
    shuttleBus,
    radarDish,
    towerBeaconMat,
    update,
    dispose,
  };
}
