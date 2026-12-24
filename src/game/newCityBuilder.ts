import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';
import {
  GRAND_BRIDGE,
  GRAND_RIVER,
  LONG_RAILWAY,
  TEN_NEW_CITIES,
  advanceRoutePoint,
  buildAllTenCitiesLayout,
  buildTruckRoutes,
  sampleBridgeHeight,
  type LineBuildingSpec,
  type TruckRouteDef,
} from './transportSystemLogic';
import { buildHollowBuildingWallColliders } from './megaWorldLogic';

export interface HeavyTruckRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheelSpinners: THREE.Object3D[];
  frontSteerPivots: THREE.Group[];
  brakeLightMats: THREE.MeshStandardMaterial[];
  beaconMat: THREE.MeshBasicMaterial;
  cabMat: THREE.MeshStandardMaterial;
  trailerMat: THREE.MeshStandardMaterial;
  shadowMesh: THREE.Mesh;
}

export interface ManagedTruck {
  id: string;
  name: string;
  rig: HeavyTruckRig;
  route: TruckRouteDef | null;
  segmentIndex: number;
  t: number;
  speed: number; // current signed m/s
  cruiseSpeed: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  halfWidth: number;
  halfLength: number;
  steerAngle: number;
  roll: number;
  velY: number;
  grounded: boolean;
  isPlayerControlled: boolean;
  parkedByPlayer: boolean;
  variant: 'box' | 'flatbed' | 'tanker';
}

export interface TrainState {
  x: number;
  z: number;
  dir: 1 | -1;
  doorsOpen: number;
  length: number;
}

export interface BuiltNewCitiesWorld {
  group: THREE.Group;
  colliders: ColliderBox[];
  layout: LineBuildingSpec[];
  trucks: ManagedTruck[];
  waypointBeacon: THREE.Group;
  update: (dt: number, elapsed: number, playerX?: number, playerZ?: number) => void;
  getTrainState: () => TrainState;
  setWaypointBeacon: (x: number, z: number, colorHex: number, visible: boolean) => void;
  dispose: () => void;
}

/**
 * Walkable elevation sampler for the 260m Grand Railway Station platforms & staircases.
 */
export function sampleStationHeight(x: number, z: number): number | null {
  const stStart = LONG_RAILWAY.stationStartX;
  const stEnd = LONG_RAILWAY.stationEndX;
  const rZ = LONG_RAILWAY.lineZ;
  if (x < stStart - 10 || x > stEnd + 10) return null;

  // Main North & South platforms (y = 1.35)
  const onNorthPlat = x >= stStart && x <= stEnd && z >= rZ - 15.6 && z <= rZ - 8.0;
  const onSouthPlat = x >= stStart && x <= stEnd && z >= rZ + 8.0 && z <= rZ + 15.6;
  const onCenterPlat = x >= stStart && x <= stEnd && z >= rZ - 1.9 && z <= rZ + 1.9;
  if (onNorthPlat || onSouthPlat || onCenterPlat) return 1.35;

  // Wide walkable ramps/stairs at West & East ends of North and South platforms (8m slope: 0 -> 1.35)
  if (z >= rZ - 15.2 && z <= rZ - 8.4 || z >= rZ + 8.4 && z <= rZ + 15.2) {
    if (x >= stStart - 8 && x < stStart) {
      return Math.max(0, Math.min(1, (x - (stStart - 8)) / 8)) * 1.35;
    }
    if (x > stEnd && x <= stEnd + 8) {
      return Math.max(0, Math.min(1, (stEnd + 8 - x) / 8)) * 1.35;
    }
  }

  // Front Terminal Entrance Stairs rising to South platform (midX ± 14)
  const stMidX = (stStart + stEnd) * 0.5;
  if (Math.abs(x - stMidX) <= 14 && z >= rZ + 15.6 && z <= rZ + 22.0) {
    const t = Math.max(0, Math.min(1, (rZ + 22.0 - z) / 6.4));
    return t * 1.35;
  }
  return null;
}

function makeSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  width = 512,
  height = 144
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, width - 16, height - 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, width / 2, height * 0.39);
  ctx.fillStyle = accentHex;
  ctx.font = '700 26px sans-serif';
  ctx.fillText(subtitle, width / 2, height * 0.74);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createHeavyTruckRig(
  cabColor: number,
  trailerColor: number,
  variant: 'box' | 'flatbed' | 'tanker',
  contactShadowTex?: THREE.Texture
): HeavyTruckRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const cabMat = new THREE.MeshStandardMaterial({ color: cabColor, roughness: 0.34, metalness: 0.28 });
  const trailerMat = new THREE.MeshStandardMaterial({ color: trailerColor, roughness: 0.48, metalness: 0.16 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1c222a, roughness: 0.72, metalness: 0.35 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xc8d2dc, roughness: 0.25, metalness: 0.78 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x1d3447, roughness: 0.08, metalness: 0.55, clearcoat: 1.0 });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff5c0 });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    emissive: 0xef4444,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  // Soft contact shadow disc underneath truck
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 13.6),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex ?? null,
      color: 0x000000,
      transparent: true,
      opacity: contactShadowTex ? 0.55 : 0.28,
      depthWrite: false,
    })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.035;
  root.add(shadowMesh);

  // Heavy Chassis Frame (+Z is front cab bumper!)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.46, 12.2), darkMetal);
  chassis.position.set(0, 0.86, 0);
  chassis.castShadow = true;
  bodyGroup.add(chassis);

  // Trailer / Cargo Variant on rear (-Z)
  if (variant === 'box') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.86, 3.05, 8.8), trailerMat);
    box.position.set(0, 2.55, -1.75);
    box.castShadow = true;
    box.receiveShadow = true;
    bodyGroup.add(box);
  } else if (variant === 'tanker') {
    const tankGeo = new THREE.CylinderGeometry(1.36, 1.36, 8.4, 14);
    tankGeo.rotateX(Math.PI / 2);
    const tank = new THREE.Mesh(tankGeo, trailerMat);
    tank.position.set(0, 2.42, -1.75);
    tank.castShadow = true;
    bodyGroup.add(tank);
  } else {
    // Flatbed with strapped cargo crates/steel beams
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.28, 8.9), darkMetal);
    bed.position.set(0, 1.24, -1.75);
    bed.castShadow = true;
    bodyGroup.add(bed);
    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.55, 3.6), new THREE.MeshStandardMaterial({ color: 0xb97a3d, roughness: 0.8 }));
    crate1.position.set(0, 2.15, -3.55);
    bodyGroup.add(crate1);
    const crate2 = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.3, 3.4), trailerMat);
    crate2.position.set(0, 2.02, 0.25);
    bodyGroup.add(crate2);
  }

  // Front Heavy Cab (+Z)
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.74, 2.58, 3.15), cabMat);
  cab.position.set(0, 2.2, 4.45);
  cab.castShadow = true;
  bodyGroup.add(cab);

  // Indian highway style roof deflector & amber warning beacon
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.34, 2.0), cabMat);
  roofTrim.position.set(0, 3.65, 4.05);
  bodyGroup.add(roofTrim);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.26, 8), beaconMat);
  beacon.position.set(0, 3.92, 4.35);
  bodyGroup.add(beacon);

  // Windshield & Side Mirrors
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.92, 0.16), glassMat);
  windshield.position.set(0, 2.72, 6.01);
  bodyGroup.add(windshield);
  [-1.52, 1.52].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 0.26), darkMetal);
    mirror.position.set(mx, 2.55, 5.55);
    bodyGroup.add(mirror);
  });

  // Front Steel Bumper, Chrome Grille & Twin Headlights
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.56, 0.42), chromeMat);
  bumper.position.set(0, 0.96, 6.12);
  bodyGroup.add(bumper);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.9, 0.12), chromeMat);
  grille.position.set(0, 1.72, 6.04);
  bodyGroup.add(grille);
  [-1.02, 1.02].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.1), headlightMat);
    hl.position.set(hx, 1.48, 6.07);
    bodyGroup.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.1), brakeLightMat);
    tl.position.set(hx, 1.02, -6.16);
    bodyGroup.add(tl);
  });

  // Twin vertical exhaust stacks behind cab
  [-1.42, 1.42].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 8), chromeMat);
    pipe.position.set(ex, 2.55, 2.95);
    bodyGroup.add(pipe);
  });

  // Rotating Wheels (front steerable + dual rear axles)
  const wheelGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.42, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.44, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelSpinners: THREE.Object3D[] = [];
  const frontSteerPivots: THREE.Group[] = [];

  const addWheel = (wx: number, wz: number, steerable: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.58, wz);
    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, darkMetal);
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    spinGroup.add(tire);
    spinGroup.add(rim);
    pivot.add(spinGroup);
    root.add(pivot);
    wheelSpinners.push(spinGroup);
    if (steerable) frontSteerPivots.push(pivot);
  };

  addWheel(-1.42, 4.7, true);
  addWheel(1.42, 4.7, true);
  addWheel(-1.42, 1.8, false);
  addWheel(1.42, 1.8, false);
  addWheel(-1.42, -3.2, false);
  addWheel(1.42, -3.2, false);
  addWheel(-1.42, -4.8, false);
  addWheel(1.42, -4.8, false);

  return {
    root,
    bodyGroup,
    wheelSpinners,
    frontSteerPivots,
    brakeLightMats: [brakeLightMat],
    beaconMat,
    cabMat,
    trailerMat,
    shadowMesh,
  };
}

export function buildNewCitiesWorld(contactShadowTex?: THREE.Texture): BuiltNewCitiesWorld {
  const group = new THREE.Group();
  group.name = 'TenNewCitiesWorld';
  const colliders: ColliderBox[] = [];

  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.9, metalness: 0.03 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.88 });
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf4efe3 });
  const yellowStripeMat = new THREE.MeshBasicMaterial({ color: 0xf2b705 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x9aa8b8, roughness: 0.38, metalness: 0.65 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x2b333d, roughness: 0.5, metalness: 0.5 });

  // =========================================================================
  // 1. GRAND RIVER CHANNEL (Deep Dark Blue + 5 Giant Sailing Cruise Ships & Boats!)
  // =========================================================================
  const riverWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x06245c,
    roughness: 0.12,
    metalness: 0.28,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.95,
  });
  const riverMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(GRAND_RIVER.width, GRAND_RIVER.maxZ - GRAND_RIVER.minZ),
    riverWaterMat
  );
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(GRAND_RIVER.centerX, -0.08, 0);
  group.add(riverMesh);

  // 5 Massive Detailed Sailing Ships & Cruise Boats gliding up and down the river!
  const shipHullWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.25 });
  const shipHullNavy = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.35 });
  const shipRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const shipGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.65 });
  const shipWindowMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const wakeMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.55 });

  const riverBoats: Array<{ group: THREE.Group; z: number; dir: 1 | -1; speed: number; x: number }> = [];
  const boatConfigs: Array<{ x: number; z: number; dir: 1 | -1; speed: number; scale: number; isCruise: boolean }> = [
    { x: GRAND_RIVER.centerX - 38, z: -380, dir: 1, speed: 12.5, scale: 1.35, isCruise: true },
    { x: GRAND_RIVER.centerX + 38, z: 220, dir: -1, speed: 10.5, scale: 1.25, isCruise: true },
    { x: GRAND_RIVER.centerX - 12, z: 80, dir: 1, speed: 8.8, scale: 1.4, isCruise: false },
    { x: GRAND_RIVER.centerX + 16, z: -140, dir: -1, speed: 9.4, scale: 1.2, isCruise: false },
    { x: GRAND_RIVER.centerX - 42, z: 440, dir: -1, speed: 14.0, scale: 1.05, isCruise: true },
  ];

  boatConfigs.forEach((cfg) => {
    const bg = new THREE.Group();
    // Main heavy hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.8, 32), cfg.isCruise ? shipHullNavy : shipRedMat);
    hull.position.y = 1.6;
    bg.add(hull);
    // Pointed bow prow
    const bow = new THREE.Mesh(new THREE.ConeGeometry(6.5, 9.5, 4), cfg.isCruise ? shipHullNavy : shipRedMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.position.set(0, 1.6, 20.5);
    bg.add(bow);
    if (cfg.isCruise) {
      // Multi-tier luxury white cruise decks
      const deck1 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.8, 25), shipHullWhite);
      deck1.position.set(0, 4.9, -1.0);
      const deck2 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.5, 19), shipHullWhite);
      deck2.position.set(0, 7.5, -1.5);
      const winStrip = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.85, 22), shipWindowMat);
      winStrip.position.set(0, 5.1, -1.0);
      const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 4.5, 10), shipRedMat);
      funnel.position.set(0, 10.6, -6.5);
      const funnelBand = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.62, 0.9, 10), shipGoldMat);
      funnelBand.position.set(0, 11.4, -6.5);
      bg.add(deck1, deck2, winStrip, funnel, funnelBand);
    } else {
      // Heavy Cargo Ship Containers + Rear Bridge
      [0xf97316, 0x22c55e, 0x3b82f6].forEach((hex, ci) => {
        const cont = new THREE.Mesh(
          new THREE.BoxGeometry(7.2, 3.2, 6.2),
          new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 })
        );
        cont.position.set(0, 5.1, 8.2 - ci * 7.2);
        bg.add(cont);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(7.6, 6.2, 5.2), shipHullWhite);
      bridge.position.set(0, 6.5, -12.2);
      bg.add(bridge);
    }
    // Soft trailing wake foam behind the boat
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 16), wakeMat);
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, 0.08, -23);
    bg.add(wake);

    bg.scale.setScalar(cfg.scale);
    bg.position.set(cfg.x, -0.05, cfg.z);
    bg.rotation.y = cfg.dir === 1 ? 0 : Math.PI;
    group.add(bg);
    riverBoats.push({ group: bg, z: cfg.z, dir: cfg.dir, speed: cfg.speed, x: cfg.x });
  });

  // Concrete Embankment River Banks on both East & West shores
  const bankMat = new THREE.MeshStandardMaterial({ color: 0x9c988e, roughness: 0.92 });
  [GRAND_RIVER.minX - 2.5, GRAND_RIVER.maxX + 2.5].forEach((bx) => {
    const bank = new THREE.Mesh(
      new THREE.BoxGeometry(5, 1.1, GRAND_RIVER.maxZ - GRAND_RIVER.minZ),
      bankMat
    );
    bank.position.set(bx, 0.05, 0);
    group.add(bank);
  });

  // =========================================================================
  // 2. GRAND LONG SUSPENSION BRIDGE (160m long, smooth raised curved deck!)
  // =========================================================================
  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'GrandSuspensionBridge';
  const deckSegs = 24;
  const segLen = GRAND_BRIDGE.length / deckSegs;
  const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0x2c343d, roughness: 0.86 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0xe5e9ee, roughness: 0.45, metalness: 0.5 });
  const pylonMat = new THREE.MeshStandardMaterial({ color: 0xd99a26, roughness: 0.35, metalness: 0.48 });

  for (let i = 0; i < deckSegs; i++) {
    const x0 = GRAND_BRIDGE.startX + i * segLen;
    const x1 = x0 + segLen;
    const xm = (x0 + x1) * 0.5;
    const y0 = sampleBridgeHeight(x0, 0) ?? 0;
    const y1 = sampleBridgeHeight(x1, 0) ?? 0;
    const ym = (y0 + y1) * 0.5;
    const slope = Math.atan2(y1 - y0, segLen);
    const lenHyp = Math.hypot(segLen, y1 - y0) + 0.12;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(lenHyp, 0.72, GRAND_BRIDGE.width),
      bridgeDeckMat
    );
    slab.position.set(xm, ym - 0.36, 0);
    slab.rotation.z = slope;
    slab.receiveShadow = true;
    bridgeGroup.add(slab);

    // Side guardrails
    [-GRAND_BRIDGE.halfWidth + 0.3, GRAND_BRIDGE.halfWidth - 0.3].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(lenHyp, 1.05, 0.42), railMat);
      rail.position.set(xm, ym + 0.52, rz);
      rail.rotation.z = slope;
      bridgeGroup.add(rail);
    });

    // Center yellow median dash on bridge
    if (i % 2 === 0) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.7, 0.08, 0.5), yellowStripeMat);
      dash.position.set(xm, ym + 0.05, 0);
      dash.rotation.z = slope;
      bridgeGroup.add(dash);
    }
  }

  // Twin Towering Suspension Pylons + Parabolic Main Cables + Suspender Rods
  const pylonTopY = 38;
  GRAND_BRIDGE.pylonXs.forEach((px) => {
    [-GRAND_BRIDGE.halfWidth - 0.6, GRAND_BRIDGE.halfWidth + 0.6].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.8, pylonTopY, 2.8), pylonMat);
      col.position.set(px, pylonTopY / 2 - 1, pz);
      col.castShadow = true;
      bridgeGroup.add(col);
    });
    // Cross-beams uniting twin legs
    [16, 26, 36].forEach((by) => {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.8, GRAND_BRIDGE.width + 2.4),
        pylonMat
      );
      beam.position.set(px, by, 0);
      bridgeGroup.add(beam);
    });
  });

  // Bridge Signboard arching above West entrance
  const bridgeSignTex = makeSignTexture(
    'NIKUNJ GRAND BRIDGE',
    '10 NEW CITIES & LONG RAILWAY ->',
    '#0f1720',
    '#f4b41a',
    768,
    144
  );
  const bridgeSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 3.8, 18),
    new THREE.MeshStandardMaterial({ map: bridgeSignTex })
  );
  bridgeSign.position.set(GRAND_BRIDGE.pylonXs[0] - 1.5, 16.5, 0);
  bridgeGroup.add(bridgeSign);

  // Suspension Main Cables (Catmull-Rom curves spanning anchors -> pylon 1 -> pylon 2 -> anchors)
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.72 });
  [-GRAND_BRIDGE.halfWidth - 0.6, GRAND_BRIDGE.halfWidth + 0.6].forEach((cz) => {
    const curvePts = [
      new THREE.Vector3(GRAND_BRIDGE.startX + 2, 2.2, cz),
      new THREE.Vector3(GRAND_BRIDGE.pylonXs[0], pylonTopY - 1.2, cz),
      new THREE.Vector3((GRAND_BRIDGE.pylonXs[0] + GRAND_BRIDGE.pylonXs[1]) * 0.5, 12.5, cz),
      new THREE.Vector3(GRAND_BRIDGE.pylonXs[1], pylonTopY - 1.2, cz),
      new THREE.Vector3(GRAND_BRIDGE.endX - 2, 2.2, cz),
    ];
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.32, 6, false), cableMat);
    bridgeGroup.add(tube);

    // Instanced vertical suspender rods dropping from main cable down to bridge deck
    const rodCount = 16;
    const rodGeo = new THREE.CylinderGeometry(0.08, 0.08, 1, 5);
    const rods = new THREE.InstancedMesh(rodGeo, cableMat, rodCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rodCount; i++) {
      const u = (i + 1) / (rodCount + 1);
      const pt = curve.getPoint(u);
      const deckY = sampleBridgeHeight(pt.x, 0) ?? 0;
      const rodH = Math.max(0.5, pt.y - deckY);
      dummy.position.set(pt.x, deckY + rodH / 2, cz);
      dummy.scale.set(1, rodH, 1);
      dummy.updateMatrix();
      rods.setMatrixAt(i, dummy.matrix);
    }
    rods.instanceMatrix.needsUpdate = true;
    rods.computeBoundingSphere();
    bridgeGroup.add(rods);
  });
  group.add(bridgeGroup);

  // =========================================================================
  // 3. LONG GRAND RAILWAY STATION (260m long!) + 930m Mainline + Express Train
  // =========================================================================
  const railGroup = new THREE.Group();
  railGroup.name = 'LongRailwayStation';
  const rZ = LONG_RAILWAY.lineZ;

  // Continuous gravel ballast bed from Old City (165) across river to Far East (1095)
  const railLen = LONG_RAILWAY.trackEndX - LONG_RAILWAY.trackStartX;
  const railMidX = (LONG_RAILWAY.trackStartX + LONG_RAILWAY.trackEndX) * 0.5;
  const ballast = new THREE.Mesh(
    new THREE.BoxGeometry(railLen, 0.28, 14),
    new THREE.MeshStandardMaterial({ color: 0x6b665f, roughness: 0.96 })
  );
  ballast.position.set(railMidX, 0.04, rZ);
  railGroup.add(ballast);

  // Twin Parallel Steel Tracks (4 rails total)
  [-4.4, -2.6, 2.6, 4.4].forEach((offsetZ) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.22, 0.22), steelMat);
    rail.position.set(railMidX, 0.28, rZ + offsetZ);
    railGroup.add(rail);
  });

  // Instanced wooden sleepers every 4.5m along the 930m mainline
  const sleeperSpacing = 4.5;
  const sleeperCount = Math.floor(railLen / sleeperSpacing);
  const sleeperGeo = new THREE.BoxGeometry(0.45, 0.14, 12.2);
  const sleepers = new THREE.InstancedMesh(
    sleeperGeo,
    new THREE.MeshStandardMaterial({ color: 0x4a3b30, roughness: 0.95 }),
    sleeperCount
  );
  const sd = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    sd.position.set(LONG_RAILWAY.trackStartX + i * sleeperSpacing, 0.18, rZ);
    sd.updateMatrix();
    sleepers.setMatrixAt(i, sd.matrix);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.computeBoundingSphere();
  railGroup.add(sleepers);

  // Dedicated Steel Truss Railway Bridge spanning across the Grand River at z = -42
  const rBridgeLen = LONG_RAILWAY.bridgeEndX - LONG_RAILWAY.bridgeStartX;
  const rBridgeMid = (LONG_RAILWAY.bridgeStartX + LONG_RAILWAY.bridgeEndX) * 0.5;
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x8a2c24, roughness: 0.45, metalness: 0.55 });
  [-7.2, 7.2].forEach((tz) => {
    const topChord = new THREE.Mesh(new THREE.BoxGeometry(rBridgeLen, 0.9, 0.9), trussMat);
    topChord.position.set(rBridgeMid, 9.2, rZ + tz);
    railGroup.add(topChord);
    const botChord = new THREE.Mesh(new THREE.BoxGeometry(rBridgeLen, 1.0, 1.0), trussMat);
    botChord.position.set(rBridgeMid, 0.6, rZ + tz);
    railGroup.add(botChord);
  });
  for (let i = 0; i <= 10; i++) {
    const px = LONG_RAILWAY.bridgeStartX + (rBridgeLen * i) / 10;
    [-7.2, 7.2].forEach((tz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9.0, 0.7), trussMat);
      post.position.set(px, 4.8, rZ + tz);
      railGroup.add(post);
    });
    const crossTop = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 15.2), trussMat);
    crossTop.position.set(px, 9.2, rZ);
    railGroup.add(crossTop);
  }

  // 260m Long Station Platforms (North Platform + Center Island + South Platform)
  const stMidX = (LONG_RAILWAY.stationStartX + LONG_RAILWAY.stationEndX) * 0.5;
  const stLen = LONG_RAILWAY.stationLength;
  const platformMat = new THREE.MeshStandardMaterial({ color: 0xcbc6bd, roughness: 0.88 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e4e79, roughness: 0.45, metalness: 0.3 });

  [-11.8, 0, 11.8].forEach((pz, idx) => {
    const pw = idx === 1 ? 3.8 : 7.6;
    const plat = new THREE.Mesh(new THREE.BoxGeometry(stLen, 1.35, pw), platformMat);
    plat.position.set(stMidX, 0.68, rZ + pz);
    plat.receiveShadow = true;
    railGroup.add(plat);

    // Yellow safety edge stripe
    const edge = new THREE.Mesh(new THREE.BoxGeometry(stLen, 0.08, 0.45), yellowStripeMat);
    edge.position.set(stMidX, 1.37, rZ + pz + (idx === 0 ? pw / 2 - 0.3 : -pw / 2 + 0.3));
    railGroup.add(edge);

    // Long corrugated shelter canopy roof overhead
    if (idx !== 1) {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(stLen - 14, 0.42, pw + 1.2), canopyMat);
      roof.position.set(stMidX, 5.4, rZ + pz);
      railGroup.add(roof);
    }
  });

  // Grand Station Terminal Building + Foot Overbridge + Iconic Yellow Board
  const term = new THREE.Mesh(
    new THREE.BoxGeometry(58, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xe8d7ba, roughness: 0.72 })
  );
  term.position.set(stMidX, 6.0, rZ + 21);
  railGroup.add(term);
  colliders.push({ minX: stMidX - 29, maxX: stMidX + 29, minZ: rZ + 16, maxZ: rZ + 26, height: 12 });

  const stSignTex = makeSignTexture(
    'LONG RAILWAY JUNCTION',
    '260m STATION · 4 PLATFORMS · EXPRESS LINE',
    '#f4b41a',
    '#111820',
    768,
    144
  );
  const stSign = new THREE.Mesh(
    new THREE.BoxGeometry(34, 4.2, 0.8),
    new THREE.MeshStandardMaterial({ map: stSignTex })
  );
  stSign.position.set(stMidX, 10.6, rZ + 26.4);
  railGroup.add(stSign);

  // Walkable Concrete Railway Station Staircases + Steel Handrails (West, East & Front!)
  const stairStepMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 });
  const stairRailMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.55 });
  const buildPlatformStairs = (sx: number, sz: number, dirX: 1 | -1, steps = 8) => {
    for (let s = 0; s < steps; s++) {
      const frac = (s + 1) / steps;
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.02, frac * 1.35, 6.8), stairStepMat);
      step.position.set(sx + dirX * s * 1.0, (frac * 1.35) * 0.5, sz);
      railGroup.add(step);
    }
    [-3.35, 3.35].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 0.14), stairRailMat);
      rail.position.set(sx + dirX * 3.5, 1.55, sz + rz);
      rail.rotation.z = dirX * 0.165;
      railGroup.add(rail);
    });
  };
  buildPlatformStairs(LONG_RAILWAY.stationStartX - 7.5, rZ - 11.8, 1);
  buildPlatformStairs(LONG_RAILWAY.stationStartX - 7.5, rZ + 11.8, 1);
  buildPlatformStairs(LONG_RAILWAY.stationEndX + 7.5, rZ - 11.8, -1);
  buildPlatformStairs(LONG_RAILWAY.stationEndX + 7.5, rZ + 11.8, -1);
  // Front South Terminal Grand Entrance Steps
  for (let s = 0; s < 8; s++) {
    const frac = (s + 1) / 8;
    const fStep = new THREE.Mesh(new THREE.BoxGeometry(26, frac * 1.35, 0.82), stairStepMat);
    fStep.position.set(stMidX, (frac * 1.35) * 0.5, rZ + 22.0 - s * 0.8);
    railGroup.add(fStep);
  }

  // Overhead Foot Overbridges (2 arches crossing the long station) + SOLID leg colliders!
  [stMidX - 65, stMidX + 65].forEach((fx) => {
    const fobDeck = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.7, 36), steelMat);
    fobDeck.position.set(fx, 7.6, rZ);
    railGroup.add(fobDeck);
    [-16, 16].forEach((sz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(4.2, 7.6, 1.4), darkSteelMat);
      leg.position.set(fx, 3.8, rZ + sz);
      railGroup.add(leg);
      colliders.push({ minX: fx - 2.1, maxX: fx + 2.1, minZ: rZ + sz - 0.7, maxZ: rZ + sz + 0.7, height: 7.6 });
    });
  });

  // Animated Long Express Train (Locomotive + 8 Linked Passenger Coaches with AUTOMATIC Sliding Doors!)
  const trainGroup = new THREE.Group();
  const locoMat = new THREE.MeshStandardMaterial({ color: 0x1a56db, roughness: 0.32, metalness: 0.45 });
  const coachMat = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.38, metalness: 0.25 });
  const coachStripeMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.5 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.65 });
  const trainGlassMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const trainDoorPairs: Array<{ left: THREE.Mesh; right: THREE.Mesh; baseX: number }> = [];

  // Locomotive
  const loco = new THREE.Mesh(new THREE.BoxGeometry(14, 3.8, 3.1), locoMat);
  loco.position.set(0, 2.2, 0);
  trainGroup.add(loco);
  const locoLight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 1.4), new THREE.MeshBasicMaterial({ color: 0xfff5c0 }));
  locoLight.position.set(7.1, 2.2, 0);
  trainGroup.add(locoLight);

  // 8 Long Passenger Coaches trailing behind with glowing windows & automatic sliding double doors!
  for (let c = 1; c <= 8; c++) {
    const cx = -c * 14.2;
    const coach = new THREE.Mesh(new THREE.BoxGeometry(13.2, 3.55, 3.0), coachMat);
    coach.position.set(cx, 2.1, 0);
    trainGroup.add(coach);
    const band = new THREE.Mesh(new THREE.BoxGeometry(13.24, 0.72, 3.05), coachStripeMat);
    band.position.set(cx, 2.65, 0);
    trainGroup.add(band);
    // Crisp glowing side windows
    const win = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.95, 3.08), trainGlassMat);
    win.position.set(cx, 2.68, 0);
    trainGroup.add(win);
    // Automatic sliding double doors on both sides (center gate)
    [-1.56, 1.56].forEach((sideZ) => {
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.14), doorMat);
      doorL.position.set(cx - 0.58, 1.72, sideZ);
      const doorR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.14), doorMat);
      doorR.position.set(cx + 0.58, 1.72, sideZ);
      trainGroup.add(doorL, doorR);
      trainDoorPairs.push({ left: doorL, right: doorR, baseX: cx });
    });
  }
  trainGroup.position.set(560, 0.2, rZ + 3.5);
  railGroup.add(trainGroup);
  group.add(railGroup);

  // =========================================================================
  // 4. ROAD NETWORK CONNECTING OLD CITY -> BRIDGE -> ALL 10 NEW CITIES
  // =========================================================================
  const roadNet = new THREE.Group();
  const addRoad = (cx: number, cz: number, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), asphaltMat);
    m.position.set(cx, -0.02, cz);
    m.receiveShadow = true;
    roadNet.add(m);
  };

  // West approach highway from Old City East Highway (165) to Bridge start (315)
  addRoad((165 + GRAND_BRIDGE.startX) / 2, 0, GRAND_BRIDGE.startX - 165 + 8, 22);
  // East Grand Express Boulevard from Bridge end (475) straight through all cities to 1105
  addRoad((GRAND_BRIDGE.endX + 1105) / 2, 0, 1105 - GRAND_BRIDGE.endX + 6, 22);

  // Horizontal Cross-Avenues serving all 10 cities & Transport Nagar Depot
  [
    { z: -475, x0: 480, x1: 1100 },
    { z: -322, x0: 480, x1: 1100 },
    { z: -222, x0: 480, x1: 1100 },
    { z: -78, x0: 480, x1: 1100 },
    { z: 30, x0: 480, x1: 1100 },
    { z: 185, x0: 480, x1: 1100 },
    { z: 398, x0: 680, x1: 900 },
  ].forEach((a) => {
    addRoad((a.x0 + a.x1) / 2, a.z, a.x1 - a.x0, 16);
    const med = new THREE.Mesh(new THREE.BoxGeometry(a.x1 - a.x0, 0.06, 0.4), yellowStripeMat);
    med.position.set((a.x0 + a.x1) / 2, 0.05, a.z);
    roadNet.add(med);
  });

  // Vertical Highway Spines separating city columns (490, 690, 895, 1090)
  [
    { x: 490, z0: -483, z1: 193 },
    { x: 690, z0: -483, z1: 406 },
    { x: 895, z0: -483, z1: 406 },
    { x: 1090, z0: -483, z1: 193 },
  ].forEach((s) => {
    addRoad(s.x, (s.z0 + s.z1) / 2, 16, s.z1 - s.z0);
    const med = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, s.z1 - s.z0), yellowStripeMat);
    med.position.set(s.x, 0.05, (s.z0 + s.z1) / 2);
    roadNet.add(med);
  });

  // Per-city internal neat grid roads + raised concrete city pad + City Signboard!
  const cityPadMat = new THREE.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.92 });
  TEN_NEW_CITIES.forEach((city) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(city.width, 0.08, city.depth), cityPadMat);
    pad.position.set(city.centerX, -0.01, city.centerZ);
    pad.receiveShadow = true;
    roadNet.add(pad);

    // Central cross street & center vertical lane inside each city
    addRoad(city.centerX, city.centerZ, city.width, 13);
    addRoad(city.centerX, city.centerZ, 12, city.depth);

    // Crisp Roadside City Welcome Arch / Board
    const sTex = makeSignTexture(
      `${city.index}. ${city.name.toUpperCase()}`,
      city.hindiName,
      '#0f1720',
      city.signHex,
      512,
      128
    );
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(16, 4.0, 0.7),
      new THREE.MeshStandardMaterial({ map: sTex })
    );
    board.position.set(city.centerX, 6.2, city.centerZ + city.depth / 2 + 1.5);
    roadNet.add(board);
    [-7.2, 7.2].forEach((lx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.2, 6), darkSteelMat);
      pole.position.set(city.centerX + lx, 3.1, city.centerZ + city.depth / 2 + 1.5);
      roadNet.add(pole);
    });
  });

  // Transport Nagar Concrete Freight Yard Apron
  const depotYard = new THREE.Mesh(new THREE.BoxGeometry(200, 0.1, 68), concreteMat);
  depotYard.position.set(585, -0.02, -242);
  depotYard.receiveShadow = true;
  roadNet.add(depotYard);

  // Transport Nagar Overhead Entry Gate Sign
  const depotTex = makeSignTexture(
    'TRANSPORT NAGAR · DEPOT',
    'CARGO CONTRACTS · FLEET BUSINESS',
    '#1f2937',
    '#f4b41a',
    768,
    144
  );
  const depotSign = new THREE.Mesh(
    new THREE.BoxGeometry(24, 4.2, 0.8),
    new THREE.MeshStandardMaterial({ map: depotTex })
  );
  depotSign.position.set(585, 8.8, -214);
  roadNet.add(depotSign);
  [-11.2, 11.2].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.8, 0.9), pylonMat);
    leg.position.set(585 + lx, 4.4, -214);
    roadNet.add(leg);
  });

  // Neat Shipping Containers stacked in Transport Nagar Yard (InstancedMesh)
  const containerGeo = new THREE.BoxGeometry(6.0, 2.7, 2.6);
  const containerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.22 });
  const containerColors = [0xd93829, 0x1e5ca8, 0x2b8a57, 0xf28f16, 0x0e7490, 0x475569];
  const cInst = new THREE.InstancedMesh(containerGeo, containerMat, 24);
  const cd = new THREE.Object3D();
  const cCol = new THREE.Color();
  let cIdx = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      for (let tier = 0; tier < 2; tier++) {
        cd.position.set(520 + col * 14 + row * 28 - (row > 1 ? 16 : 0), 1.38 + tier * 2.72, -238);
        cd.rotation.set(0, 0, 0);
        cd.scale.set(1, 1, 1);
        cd.updateMatrix();
        cInst.setMatrixAt(cIdx, cd.matrix);
        cCol.setHex(containerColors[(cIdx + row) % containerColors.length]);
        cInst.setColorAt(cIdx, cCol);
        cIdx++;
      }
    }
  }
  cInst.instanceMatrix.needsUpdate = true;
  if (cInst.instanceColor) cInst.instanceColor.needsUpdate = true;
  cInst.computeBoundingSphere();
  roadNet.add(cInst);
  group.add(roadNet);

  // =========================================================================
  // 5. ALL 10 CITIES' HOLLOW WALK-IN MARKETS, HOUSES (WITH PITCHED ROOFS!) & GODOWNS
  //    Every building has a wide 4.4m open front gate so players walk straight inside!
  // =========================================================================
  const layout = buildAllTenCitiesLayout();
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const bBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.08 });
  const bWallInst = new THREE.InstancedMesh(unitBoxGeo, bBodyMat, layout.length * 5);

  const bAccentMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.16 });
  const bAccentInst = new THREE.InstancedMesh(unitBoxGeo, bAccentMat, layout.length);

  // Interior tiled warm floors + front gate dark timber frame lintel
  const intFloorMat = new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: 0.6 });
  const intFloorInst = new THREE.InstancedMesh(unitBoxGeo, intFloorMat, layout.length);
  const lintelMat = new THREE.MeshStandardMaterial({ color: 0x3f2d20, roughness: 0.72 });
  const lintelInst = new THREE.InstancedMesh(unitBoxGeo, lintelMat, layout.length);

  // Pitched / sloped roofs on ALL houses across the 10 cities!
  const houseSpecs = layout.filter((s) => s.kind === 'house');
  const pitchedRoofGeo = new THREE.ConeGeometry(0.75, 1.0, 4);
  pitchedRoofGeo.rotateY(Math.PI / 4);
  const houseRoofInst = new THREE.InstancedMesh(
    pitchedRoofGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.76 }),
    houseSpecs.length
  );
  const houseRoofPalette = [0xb65438, 0x8f3f30, 0x2c4f6e, 0x3b6342, 0xa66b28, 0x5c3e32];

  // Window strips on non-house walls
  const winBandMat = new THREE.MeshStandardMaterial({ color: 0x243b53, roughness: 0.25, metalness: 0.45 });
  const winBandInst = new THREE.InstancedMesh(unitBoxGeo, winBandMat, layout.length);

  const dm = new THREE.Object3D();
  const colTmp = new THREE.Color();
  let wallIdx = 0;
  let hrIdx = 0;

  layout.forEach((spec, i) => {
    const wt = 0.55;
    const gateW = Math.min(4.4, Math.max(2.6, spec.w - 3.6));
    const sideSegW = (spec.w - gateW) / 2;
    const frontZ = spec.z + spec.facingDir * (spec.d / 2 - wt / 2);
    const backZ = spec.z - spec.facingDir * (spec.d / 2 - wt / 2);

    // 5 hollow exterior wall segments (Back, Left, Right, Front-Left, Front-Right)
    const wallSegs: Array<[number, number, number, number]> = [
      [spec.x, backZ, spec.w, wt],
      [spec.x - spec.w / 2 + wt / 2, spec.z, wt, spec.d],
      [spec.x + spec.w / 2 - wt / 2, spec.z, wt, spec.d],
      [spec.x - spec.w / 2 + sideSegW / 2, frontZ, sideSegW, wt],
      [spec.x + spec.w / 2 - sideSegW / 2, frontZ, sideSegW, wt],
    ];
    colTmp.setHex(spec.colorHex);
    wallSegs.forEach(([sx, sz, sw, sd]) => {
      dm.position.set(sx, spec.h / 2 + 0.04, sz);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(sw, spec.h, sd);
      dm.updateMatrix();
      bWallInst.setMatrixAt(wallIdx, dm.matrix);
      bWallInst.setColorAt(wallIdx, colTmp);
      wallIdx++;
    });

    // Warm interior floor slab so walking inside feels finished and clean
    dm.position.set(spec.x, 0.11, spec.z);
    dm.scale.set(spec.w - wt * 2, 0.14, spec.d - wt * 2);
    dm.updateMatrix();
    intFloorInst.setMatrixAt(i, dm.matrix);

    // Gate doorway lintel frame overhead (player walks smoothly underneath!)
    const lintelH = Math.max(0.65, spec.h - 3.6);
    dm.position.set(spec.x, 3.6 + lintelH / 2, frontZ);
    dm.scale.set(gateW + 0.2, lintelH, wt + 0.12);
    dm.updateMatrix();
    lintelInst.setMatrixAt(i, dm.matrix);

    // Roof slab / market front awning
    const trimY = spec.kind === 'market' ? 4.1 : spec.h + 0.25;
    const trimZ = spec.kind === 'market' ? spec.z + spec.facingDir * (spec.d / 2 + 0.85) : spec.z;
    const trimH = spec.kind === 'market' ? 0.55 : 0.52;
    const trimD = spec.kind === 'market' ? 1.8 : spec.d + 0.65;
    dm.position.set(spec.x, trimY, trimZ);
    dm.scale.set(spec.w + 0.55, trimH, trimD);
    dm.updateMatrix();
    bAccentInst.setMatrixAt(i, dm.matrix);
    colTmp.setHex(spec.accentHex);
    bAccentInst.setColorAt(i, colTmp);

    // Real pitched sloped roof cap on every house!
    if (spec.kind === 'house') {
      dm.position.set(spec.x, spec.h + 2.05, spec.z);
      dm.scale.set(spec.w * 1.07, 3.6, spec.d * 1.07);
      dm.updateMatrix();
      houseRoofInst.setMatrixAt(hrIdx, dm.matrix);
      colTmp.setHex(houseRoofPalette[(i + spec.rowIndex) % houseRoofPalette.length]);
      houseRoofInst.setColorAt(hrIdx, colTmp);
      hrIdx++;
    }

    // Flat back/side window trim strip (never blocks the open front gate!)
    dm.position.set(spec.x, Math.min(spec.h - 0.8, Math.max(4.4, spec.h * 0.68)), backZ);
    dm.scale.set(spec.w * 0.88, 1.2, wt + 0.14);
    dm.updateMatrix();
    winBandInst.setMatrixAt(i, dm.matrix);

    // Hollow 5-wall physics colliders leaving the front gate completely OPEN!
    colliders.push(...buildHollowBuildingWallColliders(spec, wt, 4.4));
  });

  [bWallInst, bAccentInst, intFloorInst, lintelInst, houseRoofInst, winBandInst].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
  });

  // Lined Avenue Trees across all 10 cities (2 draw calls total!)
  const treeCoords: Array<[number, number]> = [];
  TEN_NEW_CITIES.forEach((city) => {
    [-68, -42, -16, 16, 42, 68].forEach((ox) => {
      treeCoords.push([city.centerX + ox, city.centerZ - 9]);
      treeCoords.push([city.centerX + ox, city.centerZ + 9]);
    });
  });
  const tTrunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.24, 0.34, 3.0, 6),
    new THREE.MeshStandardMaterial({ color: 0x6b4b34, roughness: 0.92 }),
    treeCoords.length
  );
  const tCrownInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.7, 0),
    new THREE.MeshStandardMaterial({ color: 0x4b8244, roughness: 0.88 }),
    treeCoords.length
  );
  treeCoords.forEach(([tx, tz], i) => {
    dm.position.set(tx, 1.5, tz);
    dm.scale.setScalar(1);
    dm.updateMatrix();
    tTrunkInst.setMatrixAt(i, dm.matrix);
    dm.position.set(tx, 3.8, tz);
    dm.scale.setScalar(0.92 + (i % 3) * 0.14);
    dm.updateMatrix();
    tCrownInst.setMatrixAt(i, dm.matrix);
  });
  tTrunkInst.instanceMatrix.needsUpdate = true;
  tCrownInst.instanceMatrix.needsUpdate = true;
  tTrunkInst.computeBoundingSphere();
  tCrownInst.computeBoundingSphere();
  group.add(tTrunkInst);
  group.add(tCrownInst);

  // =========================================================================
  // 6. CONTINUOUS AI TRANSPORT TRUCKS + PARKED PLAYER STARTER TRUCK
  // =========================================================================
  const trucks: ManagedTruck[] = [];
  const routes = buildTruckRoutes();

  routes.forEach((route, idx) => {
    // Spawn 2 staggered trucks per major route = 24? Let's spawn 16 lively trucks smoothly spread across all 10 cities + bridge!
    const countOnRoute = idx < 4 ? 2 : 1;
    for (let k = 0; k < countOnRoute; k++) {
      const segIdx = (k * 2) % route.waypoints.length;
      const startT = k * 0.48 + (idx % 3) * 0.14;
      const pos = advanceRoutePoint(route.waypoints, segIdx, startT % 1, 0, 0);
      const rig = createHeavyTruckRig(route.cabColor, route.trailerColor, route.variant, contactShadowTex);
      const y = sampleBridgeHeight(pos.x, pos.z) ?? 0.04;
      rig.root.position.set(pos.x, y, pos.z);
      rig.root.rotation.y = pos.yaw;
      group.add(rig.root);

      trucks.push({
        id: `ai_truck_${idx}_${k}`,
        name: route.name,
        rig,
        route,
        segmentIndex: pos.segmentIndex,
        t: pos.t,
        speed: route.speed,
        cruiseSpeed: route.speed,
        x: pos.x,
        y,
        z: pos.z,
        yaw: pos.yaw,
        halfWidth: 1.55,
        halfLength: 6.25,
        steerAngle: 0,
        roll: 0,
        velY: 0,
        grounded: true,
        isPlayerControlled: false,
        parkedByPlayer: false,
        variant: route.variant,
      });
    }
  });

  // Hero Player Freight Truck parked right at Transport Nagar Main Yard (585, -222)
  const starterRig = createHeavyTruckRig(0xf4b41a, 0x1e3a5f, 'box', contactShadowTex);
  starterRig.root.position.set(585, 0.04, -222);
  starterRig.root.rotation.y = Math.PI / 2;
  group.add(starterRig.root);
  trucks.push({
    id: 'player_starter_truck',
    name: 'Nikunj Express Hauler',
    rig: starterRig,
    route: null,
    segmentIndex: 0,
    t: 0,
    speed: 0,
    cruiseSpeed: 0,
    x: 585,
    y: 0.04,
    z: -222,
    yaw: Math.PI / 2,
    halfWidth: 1.55,
    halfLength: 6.25,
    steerAngle: 0,
    roll: 0,
    velY: 0,
    grounded: true,
    isPlayerControlled: false,
    parkedByPlayer: true,
    variant: 'box',
  });

  // =========================================================================
  // 7. ACTIVE CARGO DELIVERY WAYPOINT BEACON (visible during transport jobs)
  // =========================================================================
  const waypointBeacon = new THREE.Group();
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 42, 20, 1, true), beaconMat);
  pillar.position.y = 21;
  waypointBeacon.add(pillar);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4.8, 6.2, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.28;
  waypointBeacon.add(ring);
  waypointBeacon.visible = false;
  group.add(waypointBeacon);

  const setWaypointBeacon = (x: number, z: number, colorHex: number, visible: boolean) => {
    waypointBeacon.position.set(x, 0, z);
    beaconMat.color.setHex(colorHex);
    (ring.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
    waypointBeacon.visible = visible;
  };

  // =========================================================================
  // 8. UPDATE LOOP (Express Train, Continuous AI Trucks, Water & Beacon Pulse)
  // =========================================================================
  let trainX = 560;
  let trainDir: 1 | -1 = 1;
  let trainDoorsOpen = 0;

  const getTrainState = (): TrainState => ({
    x: trainX,
    z: trainGroup.position.z,
    dir: trainDir,
    doorsOpen: trainDoorsOpen,
    length: 120,
  });

  const update = (dt: number, elapsed: number, playerX = 0, playerZ = 0) => {
    // Gentle deep-blue river shimmer
    riverWaterMat.opacity = 0.92 + Math.sin(elapsed * 1.8) * 0.04;

    // Move 5 Giant Cruise Ships & Cargo Boats smoothly along Grand River!
    for (const b of riverBoats) {
      b.z += b.dir * b.speed * dt;
      if (b.z > 580) b.z = -580;
      else if (b.z < -580) b.z = 580;
      b.group.position.z = b.z;
      b.group.rotation.z = Math.sin(elapsed * 1.2 + b.x) * 0.02;
    }

    // Move Long Express Train smoothly across the 930m mainline past the 260m station!
    const distToPlayer = Math.hypot(playerX - (trainX - trainDir * 48), playerZ - trainGroup.position.z);
    const nearStation = trainX > LONG_RAILWAY.stationStartX + 20 && trainX < LONG_RAILWAY.stationEndX + 20;
    const playerClose = distToPlayer < 32 && Math.abs(playerZ - trainGroup.position.z) < 16;
    const speedMult = playerClose ? 0.18 : nearStation ? 0.55 : 1.0;
    trainX += trainDir * 24.0 * speedMult * dt;
    if (trainX > LONG_RAILWAY.trackEndX - 18) {
      trainDir = -1;
      trainGroup.rotation.y = Math.PI;
      trainGroup.position.z = rZ - 3.5;
    } else if (trainX < LONG_RAILWAY.trackStartX + 18) {
      trainDir = 1;
      trainGroup.rotation.y = 0;
      trainGroup.position.z = rZ + 3.5;
    }
    trainGroup.position.x = trainX;

    // Automatically slide passenger coach doors open near the player or at the station!
    const targetDoors = playerClose || nearStation ? 1 : 0;
    trainDoorsOpen = THREE.MathUtils.damp(trainDoorsOpen, targetDoors, 6.5, dt);
    const slideOffset = trainDoorsOpen * 0.92;
    for (const dp of trainDoorPairs) {
      dp.left.position.x = dp.baseX - 0.58 - slideOffset;
      dp.right.position.x = dp.baseX + 0.58 + slideOffset;
    }

    // Pulse active cargo waypoint beacon
    if (waypointBeacon.visible) {
      const s = 0.92 + Math.sin(elapsed * 5.0) * 0.14;
      ring.scale.setScalar(s);
    }

    // Drive every AI truck along its continuous freight loop (including over the curved Grand Bridge!)
    for (const tr of trucks) {
      if (tr.isPlayerControlled || tr.parkedByPlayer || !tr.route) continue;
      const next = advanceRoutePoint(tr.route.waypoints, tr.segmentIndex, tr.t, tr.cruiseSpeed, dt);
      tr.segmentIndex = next.segmentIndex;
      tr.t = next.t;
      tr.x = next.x;
      tr.z = next.z;
      tr.speed = tr.cruiseSpeed;

      // Smooth turn yaw interpolation
      let diff = next.yaw - tr.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      tr.yaw += diff * Math.min(dt * 9, 1);

      const bridgeY = sampleBridgeHeight(tr.x, tr.z);
      const nextY = bridgeY ?? 0.04;
      const aheadY = sampleBridgeHeight(tr.x + Math.sin(tr.yaw) * 3.5, tr.z + Math.cos(tr.yaw) * 3.5) ?? 0.04;
      const slopePitch = -Math.atan2(aheadY - nextY, 3.5);
      tr.y = nextY;

      tr.rig.root.position.set(tr.x, tr.y, tr.z);
      tr.rig.root.rotation.y = tr.yaw;
      tr.rig.bodyGroup.rotation.x = slopePitch;
      tr.rig.bodyGroup.rotation.z = 0;

      const wDelta = (tr.speed * dt) / 0.58;
      for (const w of tr.rig.wheelSpinners) w.rotation.x += wDelta;
      tr.rig.beaconMat.color.setHex(Math.sin(elapsed * 8 + tr.segmentIndex) > 0 ? 0xfbbf24 : 0x78350f);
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

  return { group, colliders, layout, trucks, waypointBeacon, update, getTrainState, setWaypointBeacon, dispose };
}
