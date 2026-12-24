import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';

export interface ClimbablePeakDef {
  x: number;
  z: number;
  radius: number;
  height: number;
}

export const CLIMBABLE_PEAKS: ClimbablePeakDef[] = [];

/**
 * Mountains removed per user request — all terrain stays flat for the 200-city mega grid!
 */
export function sampleMountainHeight(_x: number, _z: number): number {
  return 0;
}

interface HighwayTruck {
  group: THREE.Group;
  axis: 'x' | 'z';
  lanePos: number;
  coord: number;
  dir: 1 | -1;
  speed: number;
}

interface JcbExcavator {
  root: THREE.Group;
  cabPivot: THREE.Group;
  boomPivot: THREE.Group;
  stickPivot: THREE.Group;
  bucketPivot: THREE.Group;
  beaconMat: THREE.MeshBasicMaterial;
  phase: number;
}

export interface BuiltDubaiExpansion {
  group: THREE.Group;
  colliders: ColliderBox[];
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function createSemiTruck(cabColor: number, trailerColor: number): THREE.Group {
  const g = new THREE.Group();
  const cabMat = new THREE.MeshStandardMaterial({ color: cabColor, roughness: 0.35, metalness: 0.32 });
  const trlMat = new THREE.MeshStandardMaterial({ color: trailerColor, roughness: 0.5, metalness: 0.18 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.88 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x263f54, roughness: 0.1, metalness: 0.5 });

  // Trailer container
  const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.95, 9.6), trlMat);
  trailer.position.set(0, 2.35, -2.1);
  trailer.castShadow = true;
  trailer.receiveShadow = true;
  g.add(trailer);

  // Heavy cab at +Z front
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.55, 3.3), cabMat);
  cab.position.set(0, 2.05, 4.9);
  cab.castShadow = true;
  g.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.9, 0.2), glassMat);
  windshield.position.set(0, 2.6, 6.52);
  g.add(windshield);

  // Headlights
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff5c0 });
  [-0.95, 0.95].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.08), hlMat);
    hl.position.set(hx, 1.1, 6.58);
    g.add(hl);
  });

  // Wheels
  const wGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.38, 10);
  wGeo.rotateZ(Math.PI / 2);
  [
    [-1.4, 5.1],
    [1.4, 5.1],
    [-1.4, 2.4],
    [1.4, 2.4],
    [-1.4, -3.8],
    [1.4, -3.8],
    [-1.4, -5.4],
    [1.4, -5.4],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wGeo, darkMat);
    w.position.set(wx, 0.58, wz);
    g.add(w);
  });

  return g;
}

function createJcbExcavator(phase: number): JcbExcavator {
  const root = new THREE.Group();
  const jcbYellow = new THREE.MeshStandardMaterial({ color: 0xf4b41a, roughness: 0.42, metalness: 0.25 });
  const darkIron = new THREE.MeshStandardMaterial({ color: 0x20252b, roughness: 0.72, metalness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x2c4b66, roughness: 0.12, metalness: 0.5, transparent: true, opacity: 0.75 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff9f1a });

  // Heavy Caterpillar tracks
  [-1.35, 1.35].forEach((tx) => {
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 5.2), darkIron);
    track.position.set(tx, 0.48, 0);
    track.castShadow = true;
    root.add(track);
  });
  const undercarriage = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 3.6), darkIron);
  undercarriage.position.y = 0.85;
  root.add(undercarriage);

  // Rotating upper cab & engine counterweight
  const cabPivot = new THREE.Group();
  cabPivot.position.y = 1.15;
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.55, 4.2), jcbYellow);
  body.position.set(0, 0.78, -0.45);
  body.castShadow = true;
  cabPivot.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 1.9), glassMat);
  cabin.position.set(-0.55, 2.2, 0.45);
  cabin.castShadow = true;
  cabPivot.add(cabin);

  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 2.05), jcbYellow);
  cabRoof.position.set(-0.55, 3.16, 0.45);
  cabPivot.add(cabRoof);

  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.34, 8), beaconMat);
  beacon.position.set(-0.55, 3.42, 0.45);
  cabPivot.add(beacon);

  // Articulated Hydraulic Boom Arm -> Stick -> Digging Bucket
  const boomPivot = new THREE.Group();
  boomPivot.position.set(0.45, 1.25, 1.45);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 5.4), jcbYellow);
  boom.position.set(0, 1.1, 2.3);
  boom.rotation.x = -0.48;
  boom.castShadow = true;
  boomPivot.add(boom);

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0, 2.25, 4.45);
  const stick = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.1, 0.45), jcbYellow);
  stick.position.set(0, -1.65, 0.55);
  stick.rotation.x = 0.25;
  stick.castShadow = true;
  stickPivot.add(stick);

  const bucketPivot = new THREE.Group();
  bucketPivot.position.set(0, -3.55, 1.05);
  const bucket = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 1.25), darkIron);
  bucket.position.set(0, -0.35, 0.35);
  bucket.castShadow = true;
  bucketPivot.add(bucket);

  stickPivot.add(bucketPivot);
  boomPivot.add(stickPivot);
  cabPivot.add(boomPivot);
  root.add(cabPivot);

  return { root, cabPivot, boomPivot, stickPivot, bucketPivot, beaconMat, phase };
}

export function buildDubaiExpansion(): BuiltDubaiExpansion {
  const group = new THREE.Group();
  group.name = 'DubaiMegaExpansion';
  const colliders: ColliderBox[] = [];

  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x2c3238, roughness: 0.9 });
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf4efe3 });
  const yellowStripeMat = new THREE.MeshBasicMaterial({ color: 0xf2b705 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xc8d4e0, roughness: 0.35, metalness: 0.65 });
  const glassBlue = new THREE.MeshPhysicalMaterial({ color: 0x4b87b8, roughness: 0.08, metalness: 0.62, clearcoat: 1.0 });
  const glassSilver = new THREE.MeshPhysicalMaterial({ color: 0xb9cad9, roughness: 0.1, metalness: 0.72, clearcoat: 1.0 });
  const glassGold = new THREE.MeshPhysicalMaterial({ color: 0xdba948, roughness: 0.16, metalness: 0.78, clearcoat: 0.9 });
  const whiteFacade = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.38, metalness: 0.15 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.85 });

  // =========================================================================
  // 1. CLIMBABLE WALKABLE MOUNTAIN MESHES (exact match to sampleMountainHeight)
  // =========================================================================
  CLIMBABLE_PEAKS.forEach((p) => {
    const segs = 28;
    const size = p.radius * 2;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const colTmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = p.x + lx;
      const wz = p.z + lz;
      const h = sampleMountainHeight(wx, wz);
      pos.setY(i, h - 0.15);

      // Natural elevation shading: lush grass foothills -> rugged rock -> bright snow summit
      const norm = h / Math.max(p.height, 1);
      if (norm > 0.74) colTmp.setHex(0xf0f5fb); // Snow peak
      else if (norm > 0.42) colTmp.setHex(0x6d7378); // Alpine rock
      else if (norm > 0.14) colTmp.setHex(0x5d7a4f); // Pine slope
      else colTmp.setHex(0x7c8e6c); // Valley base
      colors[i * 3] = colTmp.r;
      colors[i * 3 + 1] = colTmp.g;
      colors[i * 3 + 2] = colTmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.0,
      })
    );
    mesh.position.set(p.x, 0, p.z);
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  // =========================================================================
  // 2. MEGA MULTI-LANE HIGHWAYS (stretching ±355m across Dubai City!)
  // =========================================================================
  const hwLen = 710;
  const hwWidth = 22;

  const addHighway = (x: number, z: number, axis: 'x' | 'z') => {
    const w = axis === 'x' ? hwLen : hwWidth;
    const d = axis === 'x' ? hwWidth : hwLen;
    const road = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), asphaltMat);
    road.position.set(x, -0.01, z);
    road.receiveShadow = true;
    group.add(road);

    // Dual yellow median divider
    const div = new THREE.Mesh(
      new THREE.BoxGeometry(axis === 'x' ? hwLen : 0.45, 0.12, axis === 'x' ? 0.45 : hwLen),
      yellowStripeMat
    );
    div.position.set(x, 0.02, z);
    group.add(div);

    // Instanced dashed white lane lines
    const dashCount = 44;
    const dashGeo = new THREE.PlaneGeometry(axis === 'x' ? 7.5 : 0.32, axis === 'x' ? 0.32 : 7.5);
    dashGeo.rotateX(-Math.PI / 2);
    const dashes = new THREE.InstancedMesh(dashGeo, stripeMat, dashCount * 2);
    const dm = new THREE.Object3D();
    let idx = 0;
    for (const laneOff of [-5.2, 5.2]) {
      for (let i = 0; i < dashCount; i++) {
        const c = -335 + i * 15.5;
        if (axis === 'x') dm.position.set(c, 0.06, z + laneOff);
        else dm.position.set(x + laneOff, 0.06, c);
        dm.updateMatrix();
        dashes.setMatrixAt(idx++, dm.matrix);
      }
    }
    dashes.instanceMatrix.needsUpdate = true;
    dashes.computeBoundingSphere();
    group.add(dashes);

    // Overhead Highway Gantry Arch
    const gantry = new THREE.Group();
    if (axis === 'x') {
      gantry.position.set(0, 0, z);
      [-hwWidth / 2 - 0.5, hwWidth / 2 + 0.5].forEach((sz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9.2, 0.8), steelMat);
        post.position.set(0, 4.6, sz);
        gantry.add(post);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.8, hwWidth + 2.2), new THREE.MeshStandardMaterial({ color: 0x155b38, roughness: 0.45 }));
      beam.position.set(0, 9.2, 0);
      gantry.add(beam);
    } else {
      gantry.position.set(x, 0, 0);
      [-hwWidth / 2 - 0.5, hwWidth / 2 + 0.5].forEach((sx) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9.2, 0.8), steelMat);
        post.position.set(sx, 4.6, 0);
        gantry.add(post);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(hwWidth + 2.2, 1.8, 1.0), new THREE.MeshStandardMaterial({ color: 0x155b38, roughness: 0.45 }));
      beam.position.set(0, 9.2, 0);
      gantry.add(beam);
    }
    group.add(gantry);
  };

  // Ring of 4 Grand Mega Highways enclosing core city, station, bus stand, & airport!
  addHighway(0, -150, 'x');
  addHighway(0, 165, 'x');
  addHighway(-160, 0, 'z');
  addHighway(165, 0, 'z');

  // Connecting spur roads straight from core city out to the Mega Highways
  const spurN = new THREE.Mesh(new THREE.BoxGeometry(14, 0.07, 100), asphaltMat);
  spurN.position.set(0, -0.015, -108);
  group.add(spurN);
  const spurS = new THREE.Mesh(new THREE.BoxGeometry(14, 0.07, 118), asphaltMat);
  spurS.position.set(0, -0.015, 115);
  group.add(spurS);

  // =========================================================================
  // 3. ICONIC DUBAI SKYLINE LANDMARKS
  // =========================================================================

  // (A) BURJ-STYLE MEGA SPIRE at North Center (0, -212) — 185m tall!
  const burj = new THREE.Group();
  burj.position.set(0, 0, -212);
  const burjTiers: Array<[number, number, number]> = [
    [22, 34, 0],
    [16.5, 32, 34],
    [12.5, 28, 66],
    [9.2, 26, 94],
    [6.4, 24, 120],
    [4.0, 20, 144],
    [2.0, 16, 164],
  ];
  burjTiers.forEach(([rad, h, baseY], idx) => {
    const tier = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 0.86, rad, h, idx < 3 ? 6 : 8),
      idx % 2 === 0 ? glassSilver : glassBlue
    );
    tier.position.y = baseY + h / 2;
    tier.castShadow = true;
    burj.add(tier);
  });
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 1.35, 32, 8), steelMat);
  spire.position.y = 196;
  burj.add(spire);
  const spireBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff3b30 })
  );
  spireBeacon.position.y = 212;
  burj.add(spireBeacon);
  group.add(burj);
  colliders.push({ minX: -20, maxX: 20, minZ: -232, maxZ: -192, height: 180 });

  // (B) SAIL-TOWER HOTEL at North-East (228, -200)
  const sail = new THREE.Group();
  sail.position.set(228, 0, -200);
  const sailCore = new THREE.Mesh(new THREE.BoxGeometry(16, 92, 26), glassBlue);
  sailCore.position.y = 46;
  sail.add(sailCore);
  const sailCurve = new THREE.Mesh(new THREE.CylinderGeometry(18, 22, 96, 12, 1, false, 0, Math.PI), whiteFacade);
  sailCurve.position.set(6, 48, 0);
  sailCurve.rotation.y = Math.PI / 2;
  sail.add(sailCurve);
  const helipad = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 0.9, 16), concreteMat);
  helipad.position.set(16, 84, 0);
  sail.add(helipad);
  group.add(sail);
  colliders.push({ minX: 212, maxX: 244, minZ: -216, maxZ: -184, height: 96 });

  // (C) GOLDEN TWIN TOWERS + SKYBRIDGE at North-West (-225, -200)
  const twins = new THREE.Group();
  twins.position.set(-225, 0, -200);
  [-16, 16].forEach((tx) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(18, 108, 18), glassGold);
    t.position.set(tx, 54, 0);
    t.castShadow = true;
    twins.add(t);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(12.5, 22, 4), steelMat);
    crown.position.set(tx, 119, 0);
    crown.rotation.y = Math.PI / 4;
    twins.add(crown);
  });
  const skybridge = new THREE.Mesh(new THREE.BoxGeometry(16, 4.5, 9), steelMat);
  skybridge.position.set(0, 62, 0);
  twins.add(skybridge);
  group.add(twins);
  colliders.push({ minX: -250, maxX: -200, minZ: -212, maxZ: -188, height: 110 });

  // (D) TWISTED SPIRAL TOWER at South-East (225, 215)
  const twist = new THREE.Group();
  twist.position.set(225, 0, 215);
  for (let i = 0; i < 16; i++) {
    const floorBox = new THREE.Mesh(
      new THREE.BoxGeometry(18, 6.2, 18),
      i % 2 === 0 ? glassBlue : glassSilver
    );
    floorBox.position.y = 3.1 + i * 6.3;
    floorBox.rotation.y = i * 0.1;
    twist.add(floorBox);
  }
  group.add(twist);
  colliders.push({ minX: 214, maxX: 236, minZ: 204, maxZ: 226, height: 102 });

  // (E) Instanced Dubai Glass High-Rises flanking outer highway corridors (silky FPS!)
  const towerPositions: Array<[number, number, number, number, number]> = [
    [-110, -210, 18, 62, 18],
    [-65, -212, 22, 84, 18],
    [65, -212, 20, 92, 20],
    [115, -208, 18, 68, 22],
    [198, -108, 20, 74, 20],
    [206, -55, 22, 58, 18],
    [205, 55, 20, 66, 20],
    [208, 110, 18, 82, 18],
    [-198, -110, 18, 52, 18],
    [-204, 112, 18, 64, 18],
    [-115, 206, 22, 58, 20],
    [-60, 208, 18, 72, 18],
    [60, 208, 20, 78, 18],
    [115, 206, 22, 62, 20],
    [-145, 212, 16, 48, 16],
    [145, 212, 16, 54, 16],
    [245, -100, 18, 48, 18],
    [245, 95, 20, 56, 20],
    [245, 0, 22, 70, 22],
    [-245, 198, 20, 44, 18],
  ];
  const tGeo = new THREE.BoxGeometry(1, 1, 1);
  const tInst = new THREE.InstancedMesh(tGeo, glassBlue, towerPositions.length);
  const dm2 = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const tPalette = [0x4c8ab8, 0x6ba2c8, 0x8ea9bd, 0x3a6f9c, 0xc7a354];
  towerPositions.forEach(([tx, tz, tw, th, td], i) => {
    dm2.position.set(tx, th / 2, tz);
    dm2.rotation.set(0, 0, 0);
    dm2.scale.set(tw, th, td);
    dm2.updateMatrix();
    tInst.setMatrixAt(i, dm2.matrix);
    cTmp.setHex(tPalette[i % tPalette.length]);
    tInst.setColorAt(i, cTmp);
    colliders.push({
      minX: tx - tw / 2,
      maxX: tx + tw / 2,
      minZ: tz - td / 2,
      maxZ: tz + td / 2,
      height: th,
    });
  });
  tInst.instanceMatrix.needsUpdate = true;
  if (tInst.instanceColor) tInst.instanceColor.needsUpdate = true;
  tInst.computeBoundingSphere();
  group.add(tInst);

  // =========================================================================
  // 4. DUBAI CONSTRUCTION SITE + BIG YELLOW JCB EXCAVATORS
  // =========================================================================
  const siteGroup = new THREE.Group();
  siteGroup.position.set(-212, 0, 16);
  const dirtPad = new THREE.Mesh(
    new THREE.BoxGeometry(68, 0.14, 90),
    new THREE.MeshStandardMaterial({ color: 0xb09168, roughness: 0.96 })
  );
  dirtPad.position.y = 0.02;
  dirtPad.receiveShadow = true;
  siteGroup.add(dirtPad);

  // Dirt mounds
  [
    [-16, -24, 10, 4.8],
    [14, 22, 12, 5.4],
  ].forEach(([mx, mz, mr, mh]) => {
    const mound = new THREE.Mesh(
      new THREE.ConeGeometry(mr, mh, 10),
      new THREE.MeshStandardMaterial({ color: 0x9b7a52, roughness: 0.98 })
    );
    mound.position.set(mx, mh / 2, mz);
    siteGroup.add(mound);
  });

  // Tall Yellow Tower Crane overlooking construction zone
  const crane = new THREE.Group();
  crane.position.set(-22, 0, 12);
  const craneYellow = new THREE.MeshStandardMaterial({ color: 0xf0b21a, roughness: 0.5, metalness: 0.35 });
  const cMast = new THREE.Mesh(new THREE.BoxGeometry(2.2, 46, 2.2), craneYellow);
  cMast.position.y = 23;
  crane.add(cMast);
  const cJib = new THREE.Mesh(new THREE.BoxGeometry(36, 1.8, 1.8), craneYellow);
  cJib.position.set(10, 45.5, 0);
  crane.add(cJib);
  siteGroup.add(crane);
  group.add(siteGroup);

  // 4 Big Animated Yellow JCB Excavators actively digging & swinging!
  const jcbs: JcbExcavator[] = [];
  const jcbSpecs: Array<[number, number, number]> = [
    [-204, 2, 0.6],
    [-222, 26, -1.1],
    [-198, 42, 2.1],
    [-178, -42, 0.25], // right beside West Highway expansion!
  ];
  jcbSpecs.forEach(([jx, jz, rotY], i) => {
    const jcb = createJcbExcavator(i * 1.7);
    jcb.root.position.set(jx, 0.08, jz);
    jcb.root.rotation.y = rotY;
    group.add(jcb.root);
    jcbs.push(jcb);
    colliders.push({ minX: jx - 2.6, maxX: jx + 2.6, minZ: jz - 2.6, maxZ: jz + 2.6, height: 3.5 });
  });

  // =========================================================================
  // 5. ANIMATED SEMI-TRUCKS & CARGO HAULERS ON ALL MEGA HIGHWAYS
  // =========================================================================
  const trucks: HighwayTruck[] = [];
  const truckSpecs: Array<{
    axis: 'x' | 'z';
    lanePos: number;
    startCoord: number;
    dir: 1 | -1;
    speed: number;
    cab: number;
    trailer: number;
  }> = [
    { axis: 'x', lanePos: -155.2, startCoord: -220, dir: 1, speed: 24, cab: 0xd93829, trailer: 0xf4f6f8 },
    { axis: 'x', lanePos: -144.8, startCoord: 180, dir: -1, speed: 22, cab: 0x1e5ca8, trailer: 0xf2b705 },
    { axis: 'x', lanePos: 159.8, startCoord: -160, dir: 1, speed: 26, cab: 0x2b8a57, trailer: 0xe6ecf2 },
    { axis: 'x', lanePos: 170.2, startCoord: 210, dir: -1, speed: 20, cab: 0xf28f16, trailer: 0x3b4858 },
    { axis: 'z', lanePos: -165.2, startCoord: -240, dir: 1, speed: 23, cab: 0xf2b705, trailer: 0xf8f9fb },
    { axis: 'z', lanePos: -154.8, startCoord: 190, dir: -1, speed: 21, cab: 0x7b3fa0, trailer: 0xdfe6ee },
    { axis: 'z', lanePos: 159.8, startCoord: -190, dir: 1, speed: 25, cab: 0xc9302c, trailer: 0xd9e1ea },
    { axis: 'z', lanePos: 170.2, startCoord: 240, dir: -1, speed: 23, cab: 0x1c7a85, trailer: 0xf4b41a },
  ];

  truckSpecs.forEach((s) => {
    const mesh = createSemiTruck(s.cab, s.trailer);
    if (s.axis === 'x') {
      mesh.position.set(s.startCoord, 0.06, s.lanePos);
      mesh.rotation.y = s.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      mesh.position.set(s.lanePos, 0.06, s.startCoord);
      mesh.rotation.y = s.dir === 1 ? 0 : Math.PI;
    }
    group.add(mesh);
    trucks.push({
      group: mesh,
      axis: s.axis,
      lanePos: s.lanePos,
      coord: s.startCoord,
      dir: s.dir,
      speed: s.speed,
    });
  });

  const update = (dt: number, elapsed: number) => {
    // Move highway cargo semi-trucks smoothly back and forth around ±340m loop
    for (const t of trucks) {
      t.coord += t.dir * t.speed * dt;
      if (t.coord > 340) t.coord = -340;
      else if (t.coord < -340) t.coord = 340;
      if (t.axis === 'x') t.group.position.x = t.coord;
      else t.group.position.z = t.coord;
    }

    // Animate yellow JCB Excavators digging & swinging smoothly
    for (const j of jcbs) {
      const p = elapsed * 0.9 + j.phase;
      j.cabPivot.rotation.y = Math.sin(p * 0.7) * 0.65;
      j.boomPivot.rotation.x = Math.sin(p * 1.1) * 0.22;
      j.stickPivot.rotation.x = Math.cos(p * 1.1) * 0.28;
      j.bucketPivot.rotation.x = Math.sin(p * 1.6) * 0.42;
      j.beaconMat.color.setHex(Math.sin(elapsed * 7 + j.phase) > 0 ? 0xffae19 : 0x542c04);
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
