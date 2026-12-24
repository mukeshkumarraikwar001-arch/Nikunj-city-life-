import * as THREE from 'three';
import type { CityTexturePack } from './textures';
import type { RoadLoop } from './vehicleBuilder';
import { buildEnterableHouses, type BuiltHouses } from './enterableHouses';
import { buildCityLandmarks, type BuiltLandmarks } from './worldLandmarks';
import { buildTransitAndAirport, type BuiltTransitWorld } from './transitAndAirport';
import { buildDubaiExpansion, type BuiltDubaiExpansion } from './dubaiExpansion';
import { buildIndianWorldBiomes, type BuiltIndianBiomes } from './indianWorldBiomes';
import { buildNewCitiesWorld, type BuiltNewCitiesWorld } from './newCityBuilder';
import { buildMegaWorldExpansion, type BuiltMegaWorld } from './megaWorldBuilder';
import { buildEmpireWorldExpansion, type BuiltEmpireWorld } from './empireWorldBuilder';
import { buildInfiniteWorld, type InfiniteWorldBuild } from './infiniteWorldBuilder';
import { buildGtaWorld, type GtaWorldBuild } from './gtaWorldBuilder';
import { INFINITE_WORLD_BOUNDS, buildHighwayCoinSpawns } from './infiniteWorldLogic';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface CoinSpawnPoint {
  x: number;
  y: number;
  z: number;
}

export interface RampCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxHeight: number;
  slopeAxis: 'z' | 'x';
  slopeDir: 1 | -1; // direction going UP
}

export interface BuiltCity {
  root: THREE.Group;
  colliders: ColliderBox[];
  ramps: RampCollider[];
  coinSpawns: CoinSpawnPoint[];
  roadLoops: RoadLoop[];
  clouds: THREE.Group[];
  landmarks: BuiltLandmarks;
  houses: BuiltHouses;
  transit: BuiltTransitWorld;
  dubai: BuiltDubaiExpansion;
  biomes: BuiltIndianBiomes;
  newCities: BuiltNewCitiesWorld;
  megaWorld: BuiltMegaWorld;
  empireWorld: BuiltEmpireWorld;
  infiniteWorld: InfiniteWorldBuild;
  gtaWorld: GtaWorldBuild;
  worldBounds: number;
  fountainWaterRing: THREE.Mesh;
  windsockCone: THREE.Mesh;
  dispose: () => void;
}

export function buildCityDistrict(textures: CityTexturePack): BuiltCity {
  const root = new THREE.Group();
  root.name = 'CityDistrict';

  const colliders: ColliderBox[] = [];
  const ramps: RampCollider[] = [];
  const coinSpawns: CoinSpawnPoint[] = [];
  const clouds: THREE.Group[] = [];
  const worldBounds = INFINITE_WORLD_BOUNDS;

  // Procedural Sky Gradient Dome scaled for ALL 52 Huge Cities, Ultra-Long Highways & 240m Nikunj Tower
  const skyGeo = new THREE.SphereGeometry(4600, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x3b82f6) },
      midColor: { value: new THREE.Color(0x93c5fd) },
      horizonColor: { value: new THREE.Color(0xeff6ff) },
      sunGlowColor: { value: new THREE.Color(0xfff4d6) },
      sunDir: { value: new THREE.Vector3(0.55, 0.42, 0.45).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 sunGlowColor;
      uniform vec3 sunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.35, h));
        col = mix(col, topColor, smoothstep(0.3, 0.92, h));
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += sunGlowColor * pow(sunAmt, 12.0) * 0.28;
        col += vec3(1.0, 0.97, 0.88) * pow(sunAmt, 180.0) * 0.55;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  root.add(skyDome);

  // Huge lush green grass terrain covering all wide open empty spaces (roads stay 100% clear above y=0)
  textures.grass.wrapS = THREE.RepeatWrapping;
  textures.grass.wrapT = THREE.RepeatWrapping;
  textures.grass.repeat.set(180, 180);
  const horizonGroundMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    color: 0xf1f6fb,
    roughness: 0.72,
    metalness: 0.02,
  });
  const horizonGround = new THREE.Mesh(
    new THREE.PlaneGeometry(6400, 6400),
    horizonGroundMat
  );
  horizonGround.rotation.x = -Math.PI / 2;
  horizonGround.position.set(340, -0.18, 0);
  horizonGround.receiveShadow = true;
  root.add(horizonGround);

  // Asphalt base covering playable district roads
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    roughness: 0.88,
    metalness: 0.04,
  });
  textures.asphalt.repeat.set(14, 14);
  const roadBase = new THREE.Mesh(new THREE.PlaneGeometry(118, 118), asphaltMat);
  roadBase.rotation.x = -Math.PI / 2;
  roadBase.position.y = 0;
  roadBase.receiveShadow = true;
  root.add(roadBase);

  // Road lane markings & crosswalks (offset Y = 0.025 + polygonOffset to avoid Z-fighting)
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xeee9dd,
    roughness: 0.78,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const yellowLineMat = new THREE.MeshStandardMaterial({
    color: 0xd9a838,
    roughness: 0.76,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Ring road dashed yellow centerlines at ±25m
  const dashGeoX = new THREE.PlaneGeometry(2.6, 0.24);
  dashGeoX.rotateX(-Math.PI / 2);
  const dashGeoZ = new THREE.PlaneGeometry(0.24, 2.6);
  dashGeoZ.rotateX(-Math.PI / 2);

  for (const offset of [-25, 25]) {
    for (let p = -48; p <= 48; p += 5.5) {
      if (Math.abs(Math.abs(p) - 25) < 5) continue;
      const d1 = new THREE.Mesh(dashGeoX, yellowLineMat);
      d1.position.set(p, 0.025, offset);
      root.add(d1);

      const d2 = new THREE.Mesh(dashGeoZ, yellowLineMat);
      d2.position.set(offset, 0.025, p);
      root.add(d2);
    }
  }

  // Crosswalks leading onto Central Sun Plaza
  const crossGeo = new THREE.PlaneGeometry(0.75, 4.4);
  crossGeo.rotateX(-Math.PI / 2);
  for (const side of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      // North/South crosswalks
      const cwNS = new THREE.Mesh(crossGeo, stripeMat);
      cwNS.position.set(i * 1.45, 0.025, side * 25);
      root.add(cwNS);

      // East/West crosswalks
      const cwEW = new THREE.Mesh(crossGeo, stripeMat);
      cwEW.rotation.z = Math.PI / 2;
      cwEW.position.set(side * 25, 0.025, i * 1.45);
      root.add(cwEW);
    }
  }

  // Shared materials
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    color: 0xedf3f9,
    roughness: 0.68,
    metalness: 0.02,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.74,
    metalness: 0.02,
  });
  const plazaMat = new THREE.MeshStandardMaterial({
    map: textures.plazaTile,
    color: 0xf4f8fc,
    roughness: 0.66,
    metalness: 0.03,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    color: 0xeef5fc,
    roughness: 0.74,
    metalness: 0.02,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0xcbc3b5,
    roughness: 0.86,
    metalness: 0.02,
  });
  const metalPoleMat = new THREE.MeshStandardMaterial({
    color: 0x2c333b,
    roughness: 0.42,
    metalness: 0.78,
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cc,
    emissive: 0xffd07a,
    emissiveIntensity: 0.5,
    roughness: 0.25,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x875838,
    roughness: 0.78,
    metalness: 0.02,
  });

  // Helper to add a raised sidewalk block
  function addSidewalkBlock(cx: number, cz: number, w: number, d: number, isPlaza = false) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.16, d),
      isPlaza ? plazaMat : sidewalkMat
    );
    slab.position.set(cx, 0.02, cz);
    slab.receiveShadow = true;
    root.add(slab);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.16, 0.14, d + 0.16),
      curbMat
    );
    trim.position.set(cx, -0.01, cz);
    root.add(trim);
  }

  // Central Sun Plaza (36x36 inside ring road)
  addSidewalkBlock(0, 0, 36, 36, true);

  // Corner Park & City Blocks around the ring road
  const blockCenters: [number, number][] = [
    [-42, -42],
    [0, -42],
    [42, -42],
    [-42, 0],
    [42, 0],
    [-42, 42],
    [0, 42],
    [42, 42],
  ];
  blockCenters.forEach(([bx, bz]) => addSidewalkBlock(bx, bz, 22, 22, false));

  // Corner lawns inside Central Plaza
  const lawnOffsets: [number, number][] = [
    [-12.2, -12.2],
    [12.2, -12.2],
    [-12.2, 12.2],
    [12.2, 12.2],
  ];
  lawnOffsets.forEach(([lx, lz]) => {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.24, 9.2), concreteMat);
    bed.position.set(lx, 0.12, lz);
    bed.receiveShadow = true;
    bed.castShadow = true;
    root.add(bed);

    const turf = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.28, 8.5), grassMat);
    turf.position.set(lx, 0.13, lz);
    turf.receiveShadow = true;
    root.add(turf);
  });

  // Central Architectural Fountain (with collision box)
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, 0.08, 0);

  const basinOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.7, 0.68, 24),
    concreteMat
  );
  basinOuter.position.y = 0.34;
  basinOuter.castShadow = true;
  basinOuter.receiveShadow = true;
  fountainGroup.add(basinOuter);

  const basinWater = new THREE.Mesh(
    new THREE.CylinderGeometry(3.85, 3.85, 0.56, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x3b96b8,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.86,
    })
  );
  basinWater.position.y = 0.35;
  fountainGroup.add(basinWater);

  const centerPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.35, 1.8, 16),
    concreteMat
  );
  centerPedestal.position.y = 0.9;
  centerPedestal.castShadow = true;
  fountainGroup.add(centerPedestal);

  const topBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 0.72, 0.45, 18),
    concreteMat
  );
  topBowl.position.y = 1.72;
  topBowl.castShadow = true;
  fountainGroup.add(topBowl);

  const fountainWaterRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.08, 10, 28),
    new THREE.MeshStandardMaterial({
      color: 0xdff5ff,
      roughness: 0.15,
      transparent: true,
      opacity: 0.72,
    })
  );
  fountainWaterRing.rotation.x = Math.PI / 2;
  fountainWaterRing.position.y = 0.68;
  fountainGroup.add(fountainWaterRing);

  const bronzeFinial = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0xc99640,
      roughness: 0.25,
      metalness: 0.9,
    })
  );
  bronzeFinial.position.y = 2.25;
  bronzeFinial.castShadow = true;
  fountainGroup.add(bronzeFinial);

  root.add(fountainGroup);
  colliders.push({ minX: -4.6, maxX: 4.6, minZ: -4.6, maxZ: 4.6, height: 2.5 });

  // Architectural Building Builder (composite multi-part archetypes)
  type BuildingStyle = 'terracotta' | 'limestone' | 'glass' | 'slate' | 'brick';

  function addBuilding(
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    style: BuildingStyle,
    hasAwning = false
  ) {
    const g = new THREE.Group();
    g.position.set(cx, 0.08, cz);

    const facadeMap: Record<BuildingStyle, THREE.CanvasTexture> = {
      terracotta: textures.facadeTerracotta,
      limestone: textures.facadeLimestone,
      glass: textures.facadeGlass,
      slate: textures.facadeSlate,
      brick: textures.facadeBrick,
    };

    const isGlass = style === 'glass';
    const wallMat = new THREE.MeshStandardMaterial({
      map: facadeMap[style],
      roughnessMap: isGlass ? null : textures.facadeRoughness,
      roughness: isGlass ? 0.22 : 0.85,
      metalness: isGlass ? 0.55 : 0.04,
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Ground floor plinth base
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.3, 2.2, d + 0.3),
      concreteMat
    );
    plinth.position.y = 1.1;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    // Cornice crown
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.8, 0.85, d + 0.8),
      isGlass ? metalPoleMat : concreteMat
    );
    crown.position.y = h + 0.35;
    crown.castShadow = true;
    g.add(crown);

    // Rooftop mechanical penthouse + accent spire for tall towers
    if (h >= 20) {
      const tier = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.62, 4.4, d * 0.62),
        wallMat
      );
      tier.position.y = h + 2.55;
      tier.castShadow = true;
      g.add(tier);

      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.28, 7.5, 8),
        metalPoleMat
      );
      spire.position.y = h + 8.3;
      g.add(spire);
    } else {
      const mech = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.34, 1.8, d * 0.34),
        new THREE.MeshStandardMaterial({ color: 0x7e8790, roughness: 0.62, metalness: 0.4 })
      );
      mech.position.set(w * 0.16, h + 1.25, -d * 0.14);
      mech.castShadow = true;
      g.add(mech);
    }

    // Café striped awning facing the plaza
    if (hasAwning) {
      const awningMat = new THREE.MeshStandardMaterial({
        map: textures.awningStripe,
        roughness: 0.82,
      });
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.82, 0.18, 2.2),
        awningMat
      );
      const dirToCenterZ = cz > 0 ? -1 : cz < 0 ? 1 : 0;
      const dirToCenterX = cx > 0 ? -1 : cx < 0 ? 1 : 0;
      if (Math.abs(cz) >= Math.abs(cx)) {
        awning.position.set(0, 3.3, dirToCenterZ * (d / 2 + 0.85));
        awning.rotation.x = dirToCenterZ * 0.28;
      } else {
        awning.rotation.y = Math.PI / 2;
        awning.position.set(dirToCenterX * (w / 2 + 0.85), 3.3, 0);
        awning.rotation.z = -dirToCenterX * 0.28;
      }
      awning.castShadow = true;
      g.add(awning);
    }

    root.add(g);
    colliders.push({
      minX: cx - w / 2 - 0.2,
      maxX: cx + w / 2 + 0.2,
      minZ: cz - d / 2 - 0.2,
      maxZ: cz + d / 2 + 0.2,
      height: h,
    });
  }

  // 6 Enterable Neighborhood Houses (including My Home at 42,42) with open doorways & furnished interiors
  const houses = buildEnterableHouses(textures);
  root.add(houses.group);
  colliders.push(...houses.colliders);

  // Landmark District: Police Station (-42,0), Businessman Shop (42,0), Army Camp (0,-68)
  const landmarks = buildCityLandmarks(textures);
  root.add(landmarks.group);
  colliders.push(...landmarks.colliders);
  houses.houses.push(...landmarks.enterableBuildings);

  // Grand Railway Station (South), Bus Stand (West), International Airport (East)
  const transit = buildTransitAndAirport(textures);
  root.add(transit.group);
  colliders.push(...transit.colliders);
  houses.houses.push(...transit.enterableBuildings);

  // Dubai Mega City Expansion: Burj Spire, Sail Hotel, Highways, Trucks, JCBs, Climbable Mountains
  const dubai = buildDubaiExpansion();
  root.add(dubai.group);
  colliders.push(...dubai.colliders);

  // Indian World 3D Biomes: Desert, River, Beach, Village, Mall, Hotel, Forest & Wildlife Animals
  const biomes = buildIndianWorldBiomes();
  root.add(biomes.group);
  colliders.push(...biomes.colliders);

  // 10 New Planned Cities, Grand Long Suspension Bridge, 260m Long Railway Station & Transport Nagar Freight System
  const newCities = buildNewCitiesWorld(textures.contactShadow);
  root.add(newCities.group);
  colliders.push(...newCities.colliders);

  // 4 Grand Stadiums, 1000 KM Express Highway Ring, 3 Walk-In Showrooms, Giant Passenger Airliners & Highway Traffic
  const megaWorld = buildMegaWorldExpansion(textures.contactShadow);
  root.add(megaWorld.group);
  colliders.push(...megaWorld.colliders);

  // Cities 11-20 (20 Total!), 240m NIKUNJ CITY LED Skyscraper, Police HQ Helipad, Military Base, 4 Fictional Borders, Waterfall & Stadium Matches
  const empireWorld = buildEmpireWorldExpansion();
  root.add(empireWorld.group);
  colliders.push(...empireWorld.colliders);

  const infiniteWorld = buildInfiniteWorld();
  root.add(infiniteWorld.group);
  colliders.push(...infiniteWorld.colliders);

  const gtaWorld = buildGtaWorld();
  root.add(gtaWorld.group);
  colliders.push(...gtaWorld.colliders);

  // Streetlights (base plinth + fluted pole + arm + glowing lantern)
  function addStreetlight(x: number, z: number, facingAngle: number) {
    const lamp = new THREE.Group();
    lamp.position.set(x, 0.1, z);
    lamp.rotation.y = facingAngle;

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.55, 8), metalPoleMat);
    base.position.y = 0.275;
    base.castShadow = true;
    lamp.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.6, 8), metalPoleMat);
    pole.position.y = 2.6;
    pole.castShadow = true;
    lamp.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.05), metalPoleMat);
    arm.position.set(0, 4.88, 0.45);
    lamp.add(arm);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.48), lanternMat);
    head.position.set(0, 4.74, 0.88);
    lamp.add(head);

    root.add(lamp);
  }

  const lampCoords: [number, number, number][] = [
    [-16.5, -6.5, Math.PI / 2],
    [-16.5, 6.5, Math.PI / 2],
    [16.5, -6.5, -Math.PI / 2],
    [16.5, 6.5, -Math.PI / 2],
    [-6.5, -16.5, 0],
    [6.5, -16.5, 0],
    [-6.5, 16.5, Math.PI],
    [6.5, 16.5, Math.PI],
  ];
  lampCoords.forEach(([x, z, a]) => addStreetlight(x, z, a));

  // Park Benches around Central Plaza
  function addBench(x: number, z: number, rotY: number) {
    const bench = new THREE.Group();
    bench.position.set(x, 0.1, z);
    bench.rotation.y = rotY;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.56), woodMat);
    seat.position.y = 0.48;
    seat.castShadow = true;
    bench.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.46, 0.08), woodMat);
    back.position.set(0, 0.78, -0.24);
    back.rotation.x = -0.15;
    back.castShadow = true;
    bench.add(back);

    [-0.86, 0.86].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.52), metalPoleMat);
      leg.position.set(lx, 0.24, 0);
      leg.castShadow = true;
      bench.add(leg);
    });

    root.add(bench);
  }
  addBench(-8.2, 0, Math.PI / 2);
  addBench(8.2, 0, -Math.PI / 2);
  addBench(0, -8.2, 0);
  addBench(0, 8.2, Math.PI);

  // Instanced Multi-Tier Urban Trees (trunks + foliage with tint & scale variation)
  const treeCoords: [number, number][] = [
    [-12.2, -12.2],
    [12.2, -12.2],
    [-12.2, 12.2],
    [12.2, 12.2],
    [-15.2, -10.0],
    [15.2, -10.0],
    [-15.2, 10.0],
    [15.2, 10.0],
    [-33.5, -10.5],
    [33.5, -10.5],
    [-33.5, 10.5],
    [33.5, 10.5],
    [-10.5, -33.5],
    [10.5, -33.5],
    [-10.5, 33.5],
    [10.5, 33.5],
    [-33, -33],
    [33, -33],
    [-33, 33],
    [33, 33],
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 3.0, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4b34, roughness: 0.92 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const canopyGeo = new THREE.DodecahedronGeometry(1.75, 1);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0.0 });
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length * 2);
  canopies.castShadow = true;
  canopies.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const palette = [0x4c7c44, 0x5d8d4a, 0x3f6e3f, 0x6b984e];
  const colorTmp = new THREE.Color();

  treeCoords.forEach(([tx, tz], i) => {
    const s = 0.88 + ((i * 37) % 10) * 0.032;
    dummy.position.set(tx, 1.5 * s + 0.1, tz);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    // Primary lower canopy cluster
    dummy.position.set(tx, 3.55 * s + 0.1, tz);
    dummy.rotation.set(i * 0.3, i * 1.1, 0);
    dummy.scale.set(s * 1.05, s * 0.88, s * 1.05);
    dummy.updateMatrix();
    canopies.setMatrixAt(i * 2, dummy.matrix);
    colorTmp.setHex(palette[i % palette.length]);
    canopies.setColorAt(i * 2, colorTmp);

    // Secondary crown cluster
    dummy.position.set(tx + (i % 2 === 0 ? 0.45 : -0.45), 4.65 * s + 0.1, tz + 0.25);
    dummy.rotation.set(i * 0.5, i * 0.7, 0.15);
    dummy.scale.set(s * 0.72, s * 0.68, s * 0.72);
    dummy.updateMatrix();
    canopies.setMatrixAt(i * 2 + 1, dummy.matrix);
    colorTmp.setHex(palette[(i + 1) % palette.length]);
    canopies.setColorAt(i * 2 + 1, colorTmp);
  });

  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  canopies.computeBoundingSphere();
  root.add(trunks);
  root.add(canopies);

  // ==========================================================
  // East District Paved Airstrip / Runway (for Airplane takeoff)
  // ==========================================================
  const runwayX = 72;
  const runwayMat = new THREE.MeshStandardMaterial({
    color: 0x333840,
    roughness: 0.88,
    metalness: 0.04,
  });
  const runwaySlab = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 108), runwayMat);
  runwaySlab.position.set(runwayX, -0.02, 0);
  runwaySlab.receiveShadow = true;
  root.add(runwaySlab);

  // Taxi apron connecting city ring road to runway
  const apronSlab = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 22), sidewalkMat);
  apronSlab.position.set(60, -0.03, 18);
  apronSlab.receiveShadow = true;
  root.add(apronSlab);

  // Runway centerline dashes & threshold zebra stripes
  for (let z = -44; z <= 44; z += 7) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 3.8), stripeMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(runwayX, 0.06, z);
    root.add(dash);
  }
  for (const endZ of [-49, 49]) {
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 4.6), stripeMat);
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(runwayX + i * 1.8, 0.06, endZ);
      root.add(bar);
    }
  }

  // Instanced Runway Edge Lights
  const rLightGeo = new THREE.SphereGeometry(0.22, 8, 6);
  const rLightMat = new THREE.MeshBasicMaterial({ color: 0xffd26e });
  const rLightCount = 24;
  const runwayLights = new THREE.InstancedMesh(rLightGeo, rLightMat, rLightCount);
  let rlIdx = 0;
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 12; i++) {
      dummy.position.set(runwayX + side * 7.6, 0.2, -46 + i * 8.4);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      runwayLights.setMatrixAt(rlIdx++, dummy.matrix);
    }
  }
  runwayLights.instanceMatrix.needsUpdate = true;
  runwayLights.computeBoundingSphere();
  root.add(runwayLights);

  // Windsock Pole next to runway
  const wsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 6.2, 8), metalPoleMat);
  wsPole.position.set(runwayX + 10.5, 3.1, 14);
  wsPole.castShadow = true;
  root.add(wsPole);

  const windsockCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.5, 2.2, 10, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xe85a38,
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );
  windsockCone.rotation.z = -Math.PI / 2;
  windsockCone.position.set(runwayX + 11.7, 5.9, 14);
  root.add(windsockCone);

  // Two Sleek Drive-Up Stunt Ramps for Sports Car
  function addRamp(cx: number, cz: number, width: number, length: number, maxH: number) {
    const rampShape = new THREE.Shape();
    rampShape.moveTo(0, 0);
    rampShape.lineTo(length, 0);
    rampShape.lineTo(length, maxH);
    rampShape.closePath();

    const geo = new THREE.ExtrudeGeometry(rampShape, {
      depth: width,
      bevelEnabled: false,
    });
    geo.translate(-length / 2, 0, -width / 2);
    // Rotate so low end faces +Z and high lip faces -Z (drive North to launch)
    geo.rotateY(Math.PI / 2);

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color: 0x454d58, roughness: 0.75, metalness: 0.15 })
    );
    mesh.position.set(cx, 0.0, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);

    // Amber safety lip stripe
    const lip = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.06, 0.18, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xf0b43c, roughness: 0.4 })
    );
    lip.position.set(cx, maxH - 0.06, cz - length / 2 + 0.22);
    root.add(lip);

    ramps.push({
      minX: cx - width / 2,
      maxX: cx + width / 2,
      minZ: cz - length / 2,
      maxZ: cz + length / 2,
      maxHeight: maxH,
      slopeAxis: 'z',
      slopeDir: -1,
    });
  }
  addRamp(-58, 4, 6.2, 10.5, 2.5);
  addRamp(58, -14, 6.2, 10.5, 2.5);

  // Fluffy Multi-Puff 3D Clouds drifting overhead
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.9,
  });
  const puffGeo = new THREE.DodecahedronGeometry(1, 1);
  const cloudDefs: Array<[number, number, number, number]> = [
    [-55, 36, -42, 1.4],
    [18, 40, -68, 1.7],
    [72, 34, -22, 1.5],
    [-22, 44, 52, 1.6],
    [48, 38, 62, 1.45],
    [-76, 33, 24, 1.3],
    [8, 31, 12, 1.2],
    [95, 42, 18, 1.5],
    [-40, 46, -8, 1.35],
    [32, 33, -18, 1.25],
  ];
  cloudDefs.forEach(([cx, cy, cz, scale], idx) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    const puffs = [
      [0, 0, 0, 5.2, 2.4, 3.8],
      [-3.8, -0.5, 0.4, 3.8, 2.0, 3.2],
      [3.9, -0.4, -0.5, 4.1, 2.1, 3.4],
      [1.2, 1.3, 0.2, 3.2, 1.8, 2.8],
    ];
    puffs.forEach(([px, py, pz, sx, sy, sz]) => {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      m.position.set(px * scale, py * scale, pz * scale);
      m.scale.set(sx * scale, sy * scale, sz * scale);
      m.rotation.y = idx * 0.7;
      cg.add(m);
    });
    cg.userData.driftSpeed = 0.9 + (idx % 4) * 0.32;
    root.add(cg);
    clouds.push(cg);
  });

  // Highway, mountain, village & countryside coin spawns ONLY — ZERO coins inside Main City!
  const hwCoins = buildHighwayCoinSpawns();
  hwCoins.forEach((pt) => {
    coinSpawns.push({ x: pt.x, y: pt.y, z: pt.z });
  });

  // Two closed ring-road traffic loops (outer lane clockwise, inner lane counter-clockwise)
  const roadLoops: RoadLoop[] = [
    {
      points: [
        new THREE.Vector3(-28.0, 0, -28.0),
        new THREE.Vector3(28.0, 0, -28.0),
        new THREE.Vector3(28.0, 0, 28.0),
        new THREE.Vector3(-28.0, 0, 28.0),
      ],
    },
    {
      points: [
        new THREE.Vector3(-22.0, 0, 22.0),
        new THREE.Vector3(22.0, 0, 22.0),
        new THREE.Vector3(22.0, 0, -22.0),
        new THREE.Vector3(-22.0, 0, -22.0),
      ],
    },
  ];

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  };

  return {
    root,
    colliders,
    ramps,
    coinSpawns,
    roadLoops,
    clouds,
    landmarks,
    houses,
    transit,
    dubai,
    biomes,
    newCities,
    megaWorld,
    empireWorld,
    infiniteWorld,
    gtaWorld,
    worldBounds,
    fountainWaterRing,
    windsockCone,
    dispose,
  };
}
