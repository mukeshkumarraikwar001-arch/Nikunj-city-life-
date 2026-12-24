import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';
import {
  BANK_HEIST_HIDEOUT,
  CINEMA_HALL_COMPLEX,
  GENERATED_EXPANSION_CITIES,
  GTA_BRIDGES,
  GTA_TUNNELS,
  HOSPITAL_COMPLEX,
  MISSION_CONTACTS,
  OPEN_SHOPS_CATALOG,
  PRISON_COMPLEX,
  RESERVE_BANK,
  RIVAL_TARGETS_SPAWNS,
  sampleGtaBridgeHeight,
} from './gtaUpdateLogic';
import { ENTERTAINMENT_DISTRICT, MONSTER_ARENA } from './ultimateWorldLogic';
import { ALL_FIFTY_TWO_CITIES } from './infiniteWorldLogic';

export interface ParkedInteractiveVehicle {
  id: string;
  name: string;
  kind: 'tank' | 'police' | 'ambulance' | 'army_truck' | 'mega_truck';
  x: number;
  z: number;
  yaw: number;
  radius: number;
  colorHex: number;
}

export interface ParkedAirlinerDef {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  doorX: number;
  doorZ: number;
  liveryHex: number;
}

export interface GtaWorldBuild {
  group: THREE.Group;
  colliders: ColliderBox[];
  parkedVehicles: ParkedInteractiveVehicle[];
  parkedAirliners: ParkedAirlinerDef[];
  update: (dt: number, elapsed: number) => void;
  setVaultOpen: (openFrac: number) => void;
  setRivalDown: (id: string, down: boolean) => void;
  getRivalWorldPos: (id: string) => { x: number; z: number } | null;
  setHideoutVisible: (visible: boolean) => void;
  dispatchAmbulance: (targetX: number, targetZ: number) => void;
  dispose: () => void;
}

function makeBoardTex(
  title: string,
  sub: string,
  bg: string,
  fg: string,
  accent: string
): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 128;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.fillStyle = fg;
  ctx.font = 'bold 36px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 62);
  ctx.fillStyle = accent;
  ctx.font = '600 20px "DM Sans", sans-serif';
  ctx.fillText(sub, 256, 102);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildGtaWorld(): GtaWorldBuild {
  const group = new THREE.Group();
  const colliders: ColliderBox[] = [];
  const parkedVehicles: ParkedInteractiveVehicle[] = [];
  const animatedGuards: Array<{ mesh: THREE.Object3D; baseX: number; baseZ: number; phase: number; range: number }> = [];

  // =========================================================================
  // 1. HUGE 3-FLOOR OPEN SHOPPING MALL ATRIUM (Nikunj Grand Mega Mall)
  // =========================================================================
  const mall = new THREE.Group();
  mall.position.set(36, 0, 22);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.14,
    metalness: 0.55,
    transparent: true,
    opacity: 0.42,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xded9cf, roughness: 0.65 });
  const accentGold = new THREE.MeshStandardMaterial({ color: 0xf0b43c, roughness: 0.35, metalness: 0.6 });

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.7, 6.2), accentGold);
  canopy.position.set(0, 5.2, 5.5);
  mall.add(canopy);
  [-6.8, 6.8].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5.2, 10), accentGold);
    col.position.set(px, 2.6, 8.0);
    mall.add(col);
  });
  const mallTex = makeBoardTex('NIKUNJ MEGA MALL', '3 FLOORS · CLOTHES · TECH · FOOD', '#0f172a', '#ffffff', '#60a5fa');
  const mallSign = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.8, 0.5), new THREE.MeshStandardMaterial({ map: mallTex }));
  mallSign.position.set(0, 7.2, 6.2);
  mall.add(mallSign);
  [4.8, 9.2].forEach((fy) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.4, 2.8), concreteMat);
    slab.position.set(0, fy, 4.0);
    mall.add(slab);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(14.6, 1.0, 0.2), glassMat);
    rail.position.set(0, fy + 0.7, 5.2);
    mall.add(rail);
  });
  group.add(mall);

  // =========================================================================
  // 2. CROWDED INDIAN MARKET SHOP BOOTHS, AWNINGS, COUNTERS & PRODUCT DISPLAYS
  // =========================================================================
  const counterMat = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.72 });
  const tileMat = new THREE.MeshStandardMaterial({ color: 0xe5e0d5, roughness: 0.8 });
  const prodColors = [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15, 0xa855f7, 0xf97316];

  OPEN_SHOPS_CATALOG.forEach((shop, idx) => {
    if (shop.kind === 'mall' || shop.kind === 'car_showroom' || shop.kind === 'truck_showroom') return;
    const sg = new THREE.Group();
    sg.position.set(shop.x, 0, shop.z);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 7.2), tileMat);
    pad.position.y = 0.08;
    sg.add(pad);
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.42, 4.8),
      new THREE.MeshStandardMaterial({ color: shop.accentHex, roughness: 0.55 })
    );
    awning.position.set(0, 3.6, 0.6);
    sg.add(awning);
    [-4.2, 4.2].forEach((px) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 3.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
      );
      pole.position.set(px, 1.8, 2.7);
      sg.add(pole);
    });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 1.1), counterMat);
    counter.position.set(0, 0.55, 0.8);
    sg.add(counter);
    const register = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.52, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 })
    );
    register.position.set(1.8, 1.32, 0.8);
    sg.add(register);
    for (let i = 0; i < 4; i++) {
      const prod = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.85 + (i % 2) * 0.35, 0.72),
        new THREE.MeshStandardMaterial({ color: prodColors[(idx + i) % prodColors.length], roughness: 0.5 })
      );
      prod.position.set(-2.1 + i * 1.4, 1.25, -1.6);
      sg.add(prod);
    }
    const tex = makeBoardTex(
      shop.name.toUpperCase().slice(0, 22),
      `${shop.kind.toUpperCase()} · OPEN`,
      '#0e151d',
      '#ffffff',
      shop.accentHex
    );
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 1.75, 0.32),
      new THREE.MeshStandardMaterial({ map: tex })
    );
    sign.position.set(0, 4.75, 2.8);
    sg.add(sign);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.42, 24),
      new THREE.MeshBasicMaterial({ color: shop.accentHex, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.18, 2.8);
    sg.add(ring);
    group.add(sg);
  });

  // =========================================================================
  // 3. HUGE ILLUMINATED BRIDGES (Suspension, Concrete Expressway & Railway!)
  // =========================================================================
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.88 });
  const laneMarkMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const steelTowerMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.45, metalness: 0.55 });
  const steelRailMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.75 });
  const cableMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });

  for (const b of GTA_BRIDGES) {
    const bg = new THREE.Group();
    const totalLen = b.maxX - b.minX;
    const segs = 28;
    const segLen = totalLen / segs;
    const deckW = b.halfWidth * 2;
    const lampMat = new THREE.MeshBasicMaterial({ color: b.accentHex });

    // Smooth curved deck segments matching sampleGtaBridgeHeight exactly!
    for (let i = 0; i < segs; i++) {
      const x0 = b.minX + i * segLen;
      const x1 = x0 + segLen;
      const xm = (x0 + x1) / 2;
      const y0 = sampleGtaBridgeHeight(x0, b.centerZ) ?? 0;
      const y1 = sampleGtaBridgeHeight(x1, b.centerZ) ?? 0;
      const ym = (y0 + y1) / 2;
      const slope = Math.atan2(y1 - y0, segLen);
      const lenHyp = Math.hypot(segLen, y1 - y0);

      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(lenHyp + 0.15, 0.8, deckW),
        roadMat
      );
      deck.position.set(xm, ym - 0.35, b.centerZ);
      deck.rotation.z = slope;
      bg.add(deck);

      // Guardrails
      [-b.halfWidth + 0.35, b.halfWidth - 0.35].forEach((rz) => {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(lenHyp + 0.1, 1.05, 0.45),
          b.kind === 'railway' ? steelRailMat : concreteMat
        );
        rail.position.set(xm, ym + 0.45, b.centerZ + rz);
        rail.rotation.z = slope;
        bg.add(rail);
      });

      // Center lane dashes or steel railway tracks
      if (b.kind === 'railway') {
        [-2.4, 2.4].forEach((tz) => {
          const track = new THREE.Mesh(new THREE.BoxGeometry(lenHyp + 0.1, 0.18, 0.35), steelRailMat);
          track.position.set(xm, ym + 0.08, b.centerZ + tz);
          track.rotation.z = slope;
          bg.add(track);
        });
      } else if (i % 2 === 0) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(lenHyp * 0.55, 0.08, 0.42), laneMarkMat);
        dash.position.set(xm, ym + 0.05, b.centerZ);
        dash.rotation.z = slope;
        bg.add(dash);
      }

      // Glowing night bridge lights every 3 segments
      if (i % 3 === 0) {
        [-b.halfWidth + 0.4, b.halfWidth - 0.4].forEach((lz) => {
          const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), lampMat);
          lamp.position.set(xm, ym + 4.4, b.centerZ + lz);
          bg.add(lamp);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.4, 6), steelRailMat);
          pole.position.set(xm, ym + 2.2, b.centerZ + lz);
          bg.add(pole);
        });
      }
    }

    // Bridge-type iconic architecture
    if (b.kind === 'suspension') {
      const pylonXs = [b.minX + totalLen * 0.3, b.minX + totalLen * 0.7];
      const pylonH = 38;
      pylonXs.forEach((px) => {
        [-b.halfWidth + 0.8, b.halfWidth - 0.8].forEach((pz) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(2.6, pylonH, 2.6), steelTowerMat);
          leg.position.set(px, pylonH / 2 - 2, b.centerZ + pz);
          bg.add(leg);
        });
        const cross = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, deckW - 1), steelTowerMat);
        cross.position.set(px, pylonH - 6, b.centerZ);
        bg.add(cross);
      });
      // Main parabolic suspension cables + vertical hangers
      [-b.halfWidth + 0.8, b.halfWidth - 0.8].forEach((cz) => {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 24; k++) {
          const u = k / 24;
          const x = b.minX + u * totalLen;
          const d0 = Math.abs(x - pylonXs[0]);
          const d1 = Math.abs(x - pylonXs[1]);
          let y = b.deckHeight + 4;
          if (x < pylonXs[0]) {
            const t = d0 / (pylonXs[0] - b.minX);
            y = pylonH - 4 - t * (pylonH - 6);
          } else if (x > pylonXs[1]) {
            const t = d1 / (b.maxX - pylonXs[1]);
            y = pylonH - 4 - t * (pylonH - 6);
          } else {
            const mid = (pylonXs[0] + pylonXs[1]) / 2;
            const half = (pylonXs[1] - pylonXs[0]) / 2;
            const norm = (x - mid) / half;
            y = b.deckHeight + 6 + norm * norm * (pylonH - b.deckHeight - 10);
          }
          pts.push(new THREE.Vector3(x, y, b.centerZ + cz));
          if (k % 2 === 0 && k > 0 && k < 24) {
            const deckY = sampleGtaBridgeHeight(x, b.centerZ) ?? 0;
            const hLen = Math.max(0.5, y - deckY);
            const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, hLen, 4), steelRailMat);
            hanger.position.set(x, deckY + hLen / 2, b.centerZ + cz);
            bg.add(hanger);
          }
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.38, 6, false), cableMat);
        bg.add(cable);
      });
    } else if (b.kind === 'railway') {
      // Steel truss overhead arches across river span
      for (let rx = b.minX + 42; rx < b.maxX - 42; rx += 16) {
        [-b.halfWidth + 0.5, b.halfWidth - 0.5].forEach((rz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.9, 10, 0.9), steelRailMat);
          post.position.set(rx, b.deckHeight + 5, b.centerZ + rz);
          bg.add(post);
        });
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, deckW), steelRailMat);
        topBar.position.set(rx, b.deckHeight + 10, b.centerZ);
        bg.add(topBar);
      }
    } else {
      // Concrete support piers standing in the river
      for (let px = b.minX + 40; px < b.maxX - 40; px += 28) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, b.deckHeight + 4, deckW - 3), concreteMat);
        pier.position.set(px, (b.deckHeight - 2) / 2, b.centerZ);
        bg.add(pier);
      }
    }

    // Approach signboard
    const bSignTex = makeBoardTex(b.name.toUpperCase(), b.kind.toUpperCase() + ' · DRIVEABLE', '#0b1320', '#ffffff', b.accentHex);
    const bSign = new THREE.Mesh(new THREE.BoxGeometry(11, 2.2, 0.45), new THREE.MeshStandardMaterial({ map: bSignTex }));
    bSign.position.set(b.minX + 10, 7.6, b.centerZ);
    bSign.rotation.y = Math.PI / 2;
    bg.add(bSign);

    group.add(bg);
  }

  // =========================================================================
  // 4. ILLUMINATED MOUNTAIN TUNNELS (Drive straight through!)
  // =========================================================================
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.96 });
  for (const t of GTA_TUNNELS) {
    const tg = new THREE.Group();
    tg.position.set(t.x, 0, t.z);
    tg.rotation.y = t.rotY;

    // Roadway floor inside tunnel
    const floor = new THREE.Mesh(new THREE.BoxGeometry(t.width, 0.16, t.length), roadMat);
    floor.position.y = 0.08;
    tg.add(floor);

    // Side concrete tunnel walls + solid curved ceiling arch
    [-t.width / 2, t.width / 2].forEach((wx) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.4, t.height * 0.72, t.length), concreteMat);
      wall.position.set(wx, t.height * 0.36, 0);
      tg.add(wall);
    });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(t.width + 2.8, 1.8, t.length), concreteMat);
    roof.position.y = t.height * 0.72 + 0.9;
    tg.add(roof);

    // Rocky mountain ridge covering tunnel
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(t.width * 0.75, t.width * 1.45, 22, 12), rockMat);
    mound.rotation.x = Math.PI / 2;
    mound.scale.set(1.25, t.length / 26, 0.65);
    mound.position.set(0, t.height + 5.5, 0);
    tg.add(mound);

    // Warm LED ceiling strip lights inside tunnel
    const stripMat = new THREE.MeshBasicMaterial({ color: t.accentHex });
    for (let sz = -t.length / 2 + 8; sz <= t.length / 2 - 8; sz += 12) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 0.55), stripMat);
      strip.position.set(0, t.height * 0.72 - 0.1, sz);
      tg.add(strip);
    }

    // Tunnel Portal Signs
    const tTex = makeBoardTex(t.name.toUpperCase(), 'DRIVE THROUGH TUNNEL', '#111827', '#ffffff', t.accentHex);
    [-t.length / 2 - 0.4, t.length / 2 + 0.4].forEach((ez, i) => {
      const sign = new THREE.Mesh(new THREE.BoxGeometry(14, 2.5, 0.5), new THREE.MeshStandardMaterial({ map: tTex }));
      sign.position.set(0, t.height * 0.85 + 2.2, ez);
      if (i === 0) sign.rotation.y = Math.PI;
      tg.add(sign);
    });

    group.add(tg);
  }

  // =========================================================================
  // 5. MONSTER TRUCK STUNT ARENA (Huge Ramps, Stadium Rim & Crush Cars)
  // =========================================================================
  const arena = new THREE.Group();
  arena.position.set(MONSTER_ARENA.centerX, 0, MONSTER_ARENA.centerZ);
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x7c5836, roughness: 0.96 });
  const floorArena = new THREE.Mesh(new THREE.CircleGeometry(MONSTER_ARENA.radius, 32), dirtMat);
  floorArena.rotation.x = -Math.PI / 2;
  floorArena.position.y = 0.08;
  arena.add(floorArena);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(MONSTER_ARENA.radius - 1, 2.2, 8, 36),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 2.6;
  arena.add(rim);

  // Double stunt ramps + crushed wrecks in center
  [-18, 18].forEach((rx) => {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(12, 3.6, 16), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 }));
    ramp.position.set(rx, 1.2, 0);
    ramp.rotation.z = rx < 0 ? 0.25 : -0.25;
    arena.add(ramp);
  });
  const mTex = makeBoardTex('MONSTER TRUCK ARENA', 'STUNT JUMPS · RACING · CRUSH CARS', '#1c0f08', '#fb923c', '#facc15');
  const mSign = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 0.8), new THREE.MeshStandardMaterial({ map: mTex }));
  mSign.position.set(0, 12.5, -MONSTER_ARENA.radius + 4);
  arena.add(mSign);
  group.add(arena);

  // =========================================================================
  // 6. LUXURY CASINO & ENTERTAINMENT DISTRICT (Virtual-Money-Only Entertainment)
  // =========================================================================
  const ent = new THREE.Group();
  ent.position.set(ENTERTAINMENT_DISTRICT.centerX, 0, ENTERTAINMENT_DISTRICT.centerZ);
  const entPad = new THREE.Mesh(
    new THREE.BoxGeometry(68, 0.2, 54),
    new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.55 })
  );
  entPad.position.y = 0.1;
  ent.add(entPad);

  const casinoTower = new THREE.Mesh(
    new THREE.BoxGeometry(26, 22, 18),
    new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.25, metalness: 0.55 })
  );
  casinoTower.position.set(0, 11, -10);
  ent.add(casinoTower);

  const neonTrimMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.8, 18.6), neonTrimMat);
  trim.position.set(0, 21.8, -10);
  ent.add(trim);

  const cTex = makeBoardTex('GRAND STAR CASINO', 'VIRTUAL ₹ ONLY · NIGHTCLUB · CINEMA', '#1e062c', '#facc15', '#f472b6');
  const cSign = new THREE.Mesh(new THREE.BoxGeometry(24, 4.8, 0.6), new THREE.MeshStandardMaterial({ map: cTex }));
  cSign.position.set(0, 17, 0.1);
  ent.add(cSign);

  // Fountain Plaza
  const fountain = new THREE.Mesh(
    new THREE.CylinderGeometry(6.5, 7.2, 1.1, 20),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.45 })
  );
  fountain.position.set(0, 0.6, 15);
  ent.add(fountain);
  group.add(ent);

  // =========================================================================
  // 7. EXPLORABLE 3D JAIL & CENTRAL PRISON COMPLEX
  // =========================================================================
  const pg = new THREE.Group();
  pg.position.set(PRISON_COMPLEX.centerX, 0, PRISON_COMPLEX.centerZ);
  const prisonWallMat = new THREE.MeshStandardMaterial({ color: 0x646b73, roughness: 0.88 });
  const ironBarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.8 });
  const yardMat = new THREE.MeshStandardMaterial({ color: 0x9fa39c, roughness: 0.92 });
  const pw = PRISON_COMPLEX.width;
  const pd = PRISON_COMPLEX.depth;

  const yard = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.18, pd), yardMat);
  yard.position.y = 0.06;
  pg.add(yard);

  const wallH = 8.5;
  const addWall = (lx: number, lz: number, lw: number, ld: number, lh = wallH) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, ld), prisonWallMat);
    m.position.set(lx, lh / 2, lz);
    pg.add(m);
    colliders.push({
      minX: PRISON_COMPLEX.centerX + lx - lw / 2,
      maxX: PRISON_COMPLEX.centerX + lx + lw / 2,
      minZ: PRISON_COMPLEX.centerZ + lz - ld / 2,
      maxZ: PRISON_COMPLEX.centerZ + lz + ld / 2,
      height: lh,
    });
  };
  addWall(0, -pd / 2 + 1, pw, 2.0);
  addWall(0, pd / 2 - 1, pw, 2.0);
  addWall(-pw / 2 + 1, 0, 2.0, pd);
  addWall(pw / 2 - 1, -24, 2.0, 32);
  addWall(pw / 2 - 1, 24, 2.0, 32);

  [
    [-pw / 2 + 2.5, -pd / 2 + 2.5],
    [pw / 2 - 2.5, -pd / 2 + 2.5],
    [-pw / 2 + 2.5, pd / 2 - 2.5],
    [pw / 2 - 2.5, pd / 2 - 2.5],
  ].forEach(([tx, tz]) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(6.5, 16, 6.5), prisonWallMat);
    tower.position.set(tx, 8, tz);
    pg.add(tower);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.2, 7.6), ironBarMat);
    cabin.position.set(tx, 17.5, tz);
    pg.add(cabin);
  });

  const cellRoof = new THREE.Mesh(new THREE.BoxGeometry(36, 1.0, 20), prisonWallMat);
  cellRoof.position.set(-16, 7.5, -18);
  pg.add(cellRoof);
  const cellBack = new THREE.Mesh(new THREE.BoxGeometry(36, 7.5, 1.2), prisonWallMat);
  cellBack.position.set(-16, 3.75, -27.4);
  pg.add(cellBack);
  for (let i = -30; i <= -2; i += 2.8) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 7.5, 6), ironBarMat);
    bar.position.set(i, 3.75, -8.8);
    pg.add(bar);
  }
  for (let i = 0; i < 3; i++) {
    const tbl = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.0, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
    );
    tbl.position.set(-14 + i * 11, 0.55, 18);
    pg.add(tbl);
  }
  const prisonTex = makeBoardTex('CENTRAL PRISON', 'HIGH SECURITY · BAIL / WORK / ESCAPE', '#1f1111', '#f87171', '#facc15');
  const prisonSign = new THREE.Mesh(
    new THREE.BoxGeometry(20, 4.2, 0.6),
    new THREE.MeshStandardMaterial({ map: prisonTex })
  );
  prisonSign.position.set(pw / 2 - 1, 10.6, 0);
  prisonSign.rotation.y = Math.PI / 2;
  pg.add(prisonSign);

  const guardUniform = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdba984, roughness: 0.72 });
  [
    [16, -8],
    [16, 8],
    [-8, 6],
  ].forEach(([gx, gz], idx) => {
    const guard = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.85, 0.36), guardUniform);
    torso.position.y = 1.2;
    guard.add(torso);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.78, 0.32), ironBarMat);
    legs.position.y = 0.4;
    guard.add(legs);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skinMat);
    head.position.y = 1.85;
    guard.add(head);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.48), ironBarMat);
    cap.position.y = 2.1;
    guard.add(cap);
    guard.position.set(gx, 0.15, gz);
    pg.add(guard);
    animatedGuards.push({ mesh: guard, baseX: gx, baseZ: gz, phase: idx * 2.1, range: 6 });
  });
  group.add(pg);

  // =========================================================================
  // 8. POLICE BRANCH & ARMY CAMP IN EVERY SINGLE CITY (ALL 52 CITIES!)
  // =========================================================================
  const policeWallMat = new THREE.MeshStandardMaterial({ color: 0xeff6ff, roughness: 0.65 });
  const policeTrimMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const armyOliveMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 });
  const armyDarkMat = new THREE.MeshStandardMaterial({ color: 0x1a2e05, roughness: 0.9 });
  const sirenRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const sirenBlueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const armyUniformMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.78 });
  const policeUniformMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.7 });

  const policeSignMat = new THREE.MeshStandardMaterial({
    map: makeBoardTex('POLICE BRANCH', '24x7 PATROL · ROUND ACTIVE', '#0f172a', '#ffffff', '#60a5fa'),
  });
  const armySignMat = new THREE.MeshStandardMaterial({
    map: makeBoardTex('ARMY CAMP', 'DEFENCE OUTPOST · GUARD POST', '#142008', '#fef08a', '#84cc16'),
  });

  // Shared geometries for ultra-smooth Android performance across 52 cities
  const pBodyGeo = new THREE.BoxGeometry(10, 6.2, 8);
  const pBandGeo = new THREE.BoxGeometry(10.3, 1.1, 8.3);
  const pSignGeo = new THREE.BoxGeometry(9.2, 1.9, 0.4);
  const sirenGeo = new THREE.BoxGeometry(1.1, 0.65, 1.1);
  const aTentGeo = new THREE.BoxGeometry(11, 5.2, 8.5);
  const aRoofGeo = new THREE.ConeGeometry(8.2, 3.2, 4);
  const aTowerGeo = new THREE.BoxGeometry(3.2, 11.5, 3.2);
  const aSignGeo = new THREE.BoxGeometry(9.2, 1.9, 0.4);

  const cityAnchors: Array<{ x: number; z: number; hw: number; hd: number }> = [
    // Main city branch + army camp corners (open plaza side!)
    { x: 0, z: 0, hw: 76, hd: 68 },
    ...ALL_FIFTY_TWO_CITIES.map((c) => ({
      x: c.centerX,
      z: c.centerZ,
      hw: c.width * 0.42,
      hd: c.depth * 0.42,
    })),
  ];

  const patrolUnits: Array<{
    mesh: THREE.Group;
    cx: number;
    cz: number;
    radius: number;
    speed: number;
    phase: number;
  }> = [];

  cityAnchors.forEach((c, idx) => {
    // Police Branch at North-West edge of each city
    const px = c.x - c.hw * 0.58;
    const pz = c.z + c.hd * 0.52;
    const pb = new THREE.Group();
    pb.position.set(px, 0, pz);
    const body = new THREE.Mesh(pBodyGeo, policeWallMat);
    body.position.y = 3.1;
    pb.add(body);
    const band = new THREE.Mesh(pBandGeo, policeTrimMat);
    band.position.y = 5.6;
    pb.add(band);
    const rLight = new THREE.Mesh(sirenGeo, sirenRedMat);
    rLight.position.set(-1.5, 6.55, 0);
    pb.add(rLight);
    const bLight = new THREE.Mesh(sirenGeo, sirenBlueMat);
    bLight.position.set(1.5, 6.55, 0);
    pb.add(bLight);
    if (idx < 25) {
      const sign = new THREE.Mesh(pSignGeo, policeSignMat);
      sign.position.set(0, 7.6, 4.1);
      pb.add(sign);
    }
    group.add(pb);

    // Army Camp at South-East edge of each city
    const ax = c.x + c.hw * 0.58;
    const az = c.z - c.hd * 0.52;
    const ac = new THREE.Group();
    ac.position.set(ax, 0, az);
    const tent = new THREE.Mesh(aTentGeo, armyOliveMat);
    tent.position.y = 2.6;
    ac.add(tent);
    const roof = new THREE.Mesh(aRoofGeo, armyDarkMat);
    roof.position.y = 6.7;
    roof.rotation.y = Math.PI / 4;
    ac.add(roof);
    const watch = new THREE.Mesh(aTowerGeo, armyDarkMat);
    watch.position.set(7.2, 5.75, -1.5);
    ac.add(watch);
    if (idx < 25) {
      const asign = new THREE.Mesh(aSignGeo, armySignMat);
      asign.position.set(0, 8.8, 4.2);
      ac.add(asign);
    }
    group.add(ac);

    // Add animated roaming Police & Army Patrol units on round in Main City + first 14 cities!
    if (idx < 15) {
      const makeUnit = (isArmy: boolean) => {
        const u = new THREE.Group();
        const t = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.85, 0.34), isArmy ? armyUniformMat : policeUniformMat);
        t.position.y = 1.2;
        u.add(t);
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.78, 0.3), ironBarMat);
        l.position.y = 0.4;
        u.add(l);
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), skinMat);
        h.position.y = 1.85;
        u.add(h);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.16, 0.48),
          isArmy ? armyDarkMat : policeTrimMat
        );
        cap.position.y = 2.1;
        u.add(cap);
        group.add(u);
        return u;
      };
      patrolUnits.push({
        mesh: makeUnit(false),
        cx: px + 8,
        cz: pz + 8,
        radius: 10,
        speed: 0.65,
        phase: idx * 1.3,
      });
      patrolUnits.push({
        mesh: makeUnit(true),
        cx: ax - 8,
        cz: az - 8,
        radius: 10,
        speed: 0.52,
        phase: idx * 1.9 + 1.1,
      });
    }
  });

  // Extra visible Police & Army Patrol Officers constantly walking rounds right around Main City Plaza!
  const sharedTorsoGeo = new THREE.BoxGeometry(0.6, 0.86, 0.36);
  const sharedLegsGeo = new THREE.BoxGeometry(0.48, 0.78, 0.3);
  const sharedHeadGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
  const sharedCapGeo = new THREE.BoxGeometry(0.48, 0.16, 0.5);
  const sharedPoliceBadgeGeo = new THREE.BoxGeometry(0.14, 0.14, 0.08);
  const policeBadgeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const armyBadgeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

  const extraSquads: Array<{ x: number; z: number; r: number; army: boolean; spd: number }> = [
    // Police Officers around Main City Plaza, Bank & Police Branch/HQ
    { x: -12, z: -14, r: 11, army: false, spd: 0.72 },
    { x: 14, z: 14, r: 11, army: false, spd: 0.68 },
    { x: -44, z: 36, r: 8, army: false, spd: 0.62 },
    { x: -50, z: 42, r: 9, army: false, spd: 0.7 },
    { x: -38, z: 40, r: 7, army: false, spd: 0.64 },
    { x: -96, z: -10, r: 7, army: false, spd: 0.58 },
    { x: -110, z: -12, r: 6, army: false, spd: 0.66 },
    { x: -175, z: -125, r: 12, army: false, spd: 0.75 },
    { x: -165, z: -135, r: 10, army: false, spd: 0.6 },
    { x: -185, z: -132, r: 9, army: false, spd: 0.72 },
    { x: 24, z: -18, r: 10, army: false, spd: 0.65 },
    { x: 10, z: -30, r: 11, army: false, spd: 0.69 },
    // Army Soldiers guarding Main City Army Camp & Central Military Base
    { x: -16, z: 12, r: 10, army: true, spd: 0.65 },
    { x: 18, z: -12, r: 10, army: true, spd: 0.62 },
    { x: 44, z: -36, r: 9, army: true, spd: 0.55 },
    { x: 52, z: -30, r: 8, army: true, spd: 0.58 },
    { x: 38, z: -42, r: 7, army: true, spd: 0.52 },
    { x: 48, z: -44, r: 9, army: true, spd: 0.6 },
    { x: -345, z: -335, r: 11, army: true, spd: 0.55 },
    { x: -360, z: -340, r: 12, army: true, spd: 0.58 },
    { x: -355, z: -355, r: 10, army: true, spd: 0.5 },
    { x: -370, z: -342, r: 9, army: true, spd: 0.56 },
    { x: -348, z: -352, r: 8, army: true, spd: 0.62 },
    { x: -365, z: -330, r: 10, army: true, spd: 0.54 },
  ];
  extraSquads.forEach((sp, i) => {
    const u = new THREE.Group();
    const t = new THREE.Mesh(sharedTorsoGeo, sp.army ? armyUniformMat : policeUniformMat);
    t.position.y = 1.2;
    u.add(t);
    const l = new THREE.Mesh(sharedLegsGeo, ironBarMat);
    l.position.y = 0.4;
    u.add(l);
    const h = new THREE.Mesh(sharedHeadGeo, skinMat);
    h.position.y = 1.86;
    u.add(h);
    const cap = new THREE.Mesh(sharedCapGeo, sp.army ? armyDarkMat : policeTrimMat);
    cap.position.y = 2.12;
    u.add(cap);
    const badge = new THREE.Mesh(sharedPoliceBadgeGeo, sp.army ? armyBadgeMat : policeBadgeMat);
    badge.position.set(0.12, 1.32, 0.2);
    u.add(badge);
    group.add(u);
    patrolUnits.push({ mesh: u, cx: sp.x, cz: sp.z, radius: sp.r, speed: sp.spd, phase: i * 1.15 });
  });

  // =========================================================================
  // 9. NIKUNJ MEGA TRUCK SHOWROOM (Beside Car Showroom at x=222, z=74)
  // =========================================================================
  const tsGroup = new THREE.Group();
  tsGroup.position.set(222, 0, 74);

  const tsPad = new THREE.Mesh(
    new THREE.BoxGeometry(44, 0.22, 26),
    new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.72, metalness: 0.15 })
  );
  tsPad.position.y = 0.11;
  tsGroup.add(tsPad);

  const tsBorder = new THREE.Mesh(
    new THREE.BoxGeometry(44.6, 0.12, 26.6),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, metalness: 0.35 })
  );
  tsBorder.position.y = 0.06;
  tsGroup.add(tsBorder);

  // Overhead steel canopy frame
  const tsRoof = new THREE.Mesh(
    new THREE.BoxGeometry(42, 0.9, 18),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.6 })
  );
  tsRoof.position.set(0, 10.6, -2.5);
  tsGroup.add(tsRoof);

  const tsStripe = new THREE.Mesh(
    new THREE.BoxGeometry(42.4, 0.5, 0.5),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  tsStripe.position.set(0, 10.5, 6.6);
  tsGroup.add(tsStripe);

  const tsPillarGeo = new THREE.CylinderGeometry(0.42, 0.48, 10.6, 8);
  const tsPillarMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.65 });
  [-19, -6.5, 6.5, 19].forEach((px) => {
    [-10.5, 5.5].forEach((pz) => {
      const pil = new THREE.Mesh(tsPillarGeo, tsPillarMat);
      pil.position.set(px, 5.3, pz);
      tsGroup.add(pil);
    });
  });

  const tsTex = makeBoardTex('TRUCK SHOWROOM', 'CARGO · TIPPER · TANKER · MONSTER', '#18100a', '#ffffff', '#f97316');
  const tsSign = new THREE.Mesh(new THREE.BoxGeometry(22, 3.8, 0.5), new THREE.MeshStandardMaterial({ map: tsTex }));
  tsSign.position.set(0, 13.0, 6.4);
  tsGroup.add(tsSign);

  // Shared display truck geometries
  const tkWheelGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.72, 12);
  tkWheelGeo.rotateZ(Math.PI / 2);
  const tkTireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.92 });
  const tkRimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.3, metalness: 0.8 });
  const tkCabGeo = new THREE.BoxGeometry(3.3, 2.8, 2.9);
  const tkGlassGeo = new THREE.BoxGeometry(2.9, 1.1, 0.14);
  const tkGlassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.65 });
  const tkPlinthGeo = new THREE.BoxGeometry(5.6, 0.34, 11.4);
  const tkPlinthMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.35 });
  const tkChassisGeo = new THREE.BoxGeometry(2.6, 0.65, 9.6);
  const tkHeadlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tkHeadGeo = new THREE.BoxGeometry(0.55, 0.35, 0.12);

  const truckShowcase: Array<{ x: number; bodyHex: number; cabHex: number; kind: 'cargo' | 'tipper' | 'tanker' | 'monster' }> = [
    { x: -14.5, bodyHex: 0xfacc15, cabHex: 0xd97706, kind: 'cargo' },
    { x: -4.8, bodyHex: 0xf97316, cabHex: 0x1e293b, kind: 'tipper' },
    { x: 4.8, bodyHex: 0xe2e8f0, cabHex: 0x2563eb, kind: 'tanker' },
    { x: 14.5, bodyHex: 0xdc2626, cabHex: 0x991b1b, kind: 'monster' },
  ];

  truckShowcase.forEach((tk) => {
    const g = new THREE.Group();
    g.position.set(tk.x, 0.22, -0.4);
    const plinth = new THREE.Mesh(tkPlinthGeo, tkPlinthMat);
    plinth.position.y = 0.17;
    g.add(plinth);

    const tkRoot = new THREE.Group();
    tkRoot.position.y = tk.kind === 'monster' ? 0.95 : 0.34;
    const chassis = new THREE.Mesh(tkChassisGeo, tkTireMat);
    chassis.position.set(0, 1.15, -0.2);
    tkRoot.add(chassis);

    const cabMat = new THREE.MeshStandardMaterial({ color: tk.cabHex, roughness: 0.32, metalness: 0.5 });
    const cab = new THREE.Mesh(tkCabGeo, cabMat);
    cab.position.set(0, 2.75, 2.95);
    tkRoot.add(cab);

    const wind = new THREE.Mesh(tkGlassGeo, tkGlassMat);
    wind.position.set(0, 3.15, 4.42);
    tkRoot.add(wind);

    [-1.05, 1.05].forEach((hx) => {
      const hl = new THREE.Mesh(tkHeadGeo, tkHeadlightMat);
      hl.position.set(hx, 1.95, 4.42);
      tkRoot.add(hl);
    });

    const bodyMat = new THREE.MeshStandardMaterial({ color: tk.bodyHex, roughness: 0.38, metalness: tk.kind === 'tanker' ? 0.72 : 0.32 });
    if (tk.kind === 'tanker') {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 6.2, 14), bodyMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(0, 3.05, -1.75);
      tkRoot.add(tank);
    } else if (tk.kind === 'tipper') {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.25, 6.0), bodyMat);
      bed.position.set(0, 2.7, -1.75);
      bed.rotation.x = -0.14;
      tkRoot.add(bed);
    } else if (tk.kind === 'monster') {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(3.55, 1.7, 5.8), bodyMat);
      bed.position.set(0, 2.35, -1.65);
      tkRoot.add(bed);
      const roll = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, 0.28), tkRimMat);
      roll.position.set(0, 3.9, 1.2);
      tkRoot.add(roll);
    } else {
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(3.55, 3.4, 6.4), bodyMat);
      cargo.position.set(0, 3.25, -1.85);
      tkRoot.add(cargo);
    }

    const wScale = tk.kind === 'monster' ? 1.48 : 1.0;
    const wheelZs = tk.kind === 'monster' ? [-2.7, 2.7] : [-3.5, -1.6, 2.9];
    wheelZs.forEach((wz) => {
      [-1.72, 1.72].forEach((wx) => {
        const w = new THREE.Mesh(tkWheelGeo, tkTireMat);
        w.position.set(wx, 0.95 * wScale, wz);
        w.scale.setScalar(wScale);
        tkRoot.add(w);
        const rim = new THREE.Mesh(tkWheelGeo, tkRimMat);
        rim.position.set(wx + (wx > 0 ? 0.08 : -0.08), 0.95 * wScale, wz);
        rim.scale.set(0.55 * wScale, 0.52 * wScale, 0.52 * wScale);
        tkRoot.add(rim);
      });
    });

    g.add(tkRoot);
    tsGroup.add(g);
  });

  group.add(tsGroup);

  // =========================================================================
  // 10. MASSIVE INTERNATIONAL AIRPORT (x: -10..270, z: -295 — safely W of river & S of North Tunnel)
  // =========================================================================
  const apGroup = new THREE.Group();
  // Tarmac apron & 280m runway
  const apApron = new THREE.Mesh(
    new THREE.BoxGeometry(290, 0.16, 86),
    new THREE.MeshStandardMaterial({ color: 0x333b45, roughness: 0.9 })
  );
  apApron.position.set(130, 0.08, -278);
  apGroup.add(apApron);

  const apRunway = new THREE.Mesh(
    new THREE.BoxGeometry(280, 0.22, 28),
    new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.86 })
  );
  apRunway.position.set(130, 0.11, -295);
  apGroup.add(apRunway);

  // Runway centerline dashes & threshold zebra bars (shared geometries!)
  const dashGeo = new THREE.BoxGeometry(7.5, 0.06, 0.72);
  for (let rx = 2; rx <= 258; rx += 15) {
    const dash = new THREE.Mesh(dashGeo, laneMarkMat);
    dash.position.set(rx, 0.24, -295);
    apGroup.add(dash);
  }
  const zebraGeo = new THREE.BoxGeometry(9.0, 0.06, 1.5);
  [-5, 265].forEach((tx) => {
    for (let rz = -306; rz <= -284; rz += 3.6) {
      const zBar = new THREE.Mesh(zebraGeo, laneMarkMat);
      zBar.position.set(tx, 0.24, rz);
      apGroup.add(zBar);
    }
  });

  // Runway edge beacon lights (shared geometries & 2 shared materials)
  const apEdgeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const apEdgeGreenMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  const apLightGeo = new THREE.BoxGeometry(0.7, 0.45, 0.7);
  for (let lx = -6; lx <= 266; lx += 17) {
    const isEnd = lx < 8 || lx > 252;
    [-309.5, -280.5].forEach((lz) => {
      const l = new THREE.Mesh(apLightGeo, isEnd ? apEdgeGreenMat : apEdgeWhiteMat);
      l.position.set(lx, 0.35, lz);
      apGroup.add(l);
    });
  }

  // Huge Curved/Glass International Terminal Building
  const termMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.25 });
  const termGlassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.7, transparent: true, opacity: 0.72 });
  const termBase = new THREE.Mesh(new THREE.BoxGeometry(76, 15.5, 24), termMat);
  termBase.position.set(130, 7.75, -248);
  apGroup.add(termBase);

  const termGlass = new THREE.Mesh(new THREE.BoxGeometry(76.6, 10.5, 16), termGlassMat);
  termGlass.position.set(130, 7.8, -252.5);
  apGroup.add(termGlass);

  const termRoof = new THREE.Mesh(
    new THREE.BoxGeometry(84, 1.8, 30),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 })
  );
  termRoof.position.set(130, 16.4, -249);
  apGroup.add(termRoof);

  const termTex = makeBoardTex('NIKUNJ INTL AIRPORT', 'TERMINAL 1 · GLOBAL RUNWAY 280M', '#0b1526', '#ffffff', '#38bdf8');
  const termSign = new THREE.Mesh(new THREE.BoxGeometry(36, 4.6, 0.6), new THREE.MeshStandardMaterial({ map: termTex }));
  termSign.position.set(130, 19.6, -234.5);
  apGroup.add(termSign);
  const termSignBack = termSign.clone();
  termSignBack.position.set(130, 19.6, -263.5);
  termSignBack.rotation.y = Math.PI;
  apGroup.add(termSignBack);

  // 3 Boarding Jetways / Skybridges connecting Terminal to Parked Jets
  const jetwayGeo = new THREE.BoxGeometry(3.2, 2.8, 18);
  [92, 130, 168].forEach((jx) => {
    const jw = new THREE.Mesh(jetwayGeo, termMat);
    jw.position.set(jx, 5.2, -266);
    apGroup.add(jw);
  });

  // Tall Iconic 34m ATC Control Tower with rotating Radar & blinking red beacon
  const atcBase = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 5.2, 28, 10), termMat);
  atcBase.position.set(70, 14, -248);
  apGroup.add(atcBase);
  const atcDeck = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 5.0, 5.2, 10), termGlassMat);
  atcDeck.position.set(70, 29.8, -248);
  apGroup.add(atcDeck);
  const atcCap = new THREE.Mesh(new THREE.CylinderGeometry(8.0, 7.2, 1.4, 10), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 }));
  atcCap.position.set(70, 33.1, -248);
  apGroup.add(atcCap);

  const atcRadarPivot = new THREE.Group();
  atcRadarPivot.position.set(70, 35.4, -248);
  const radarBar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 0.5), steelRailMat);
  atcRadarPivot.add(radarBar);
  const atcBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), atcBeaconMat);
  atcBeacon.position.y = 1.8;
  atcRadarPivot.add(atcBeacon);
  apGroup.add(atcRadarPivot);

  // 3 Giant Parked Passenger Airliners on the Apron (shared geometries!)
  const jetBodyGeo = new THREE.CylinderGeometry(2.15, 1.8, 22, 12);
  jetBodyGeo.rotateX(Math.PI / 2);
  const jetNoseGeo = new THREE.ConeGeometry(2.15, 4.8, 12);
  jetNoseGeo.rotateX(Math.PI / 2);
  const jetWingGeo = new THREE.BoxGeometry(22, 0.36, 4.4);
  const jetTailFinGeo = new THREE.BoxGeometry(0.45, 5.8, 3.8);
  const jetTailHGeo = new THREE.BoxGeometry(8.5, 0.32, 2.6);
  const jetEngGeo = new THREE.CylinderGeometry(0.75, 0.75, 3.2, 10);
  jetEngGeo.rotateX(Math.PI / 2);
  const jetWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.35 });
  const jetLiveryColors = [0x0ea5e9, 0xef4444, 0xf59e0b];
  const jetNames = ['Nikunj Sky 101', 'Bharat Express 202', 'SnowWing 303'];
  const parkedAirliners: ParkedAirlinerDef[] = [];
  const stairMetalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.5 });
  const stairRailMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.35 });
  const jetDoorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
  const addJetBoardingStairsAndCollider = (
    parent: THREE.Group,
    id: string,
    name: string,
    px: number,
    pz: number,
    liveryHex: number
  ) => {
    // Solid fuselage collider so player cannot walk through the parked airliner
    colliders.push({
      minX: px - 2.35,
      maxX: px + 2.35,
      minZ: pz - 12.8,
      maxZ: pz + 11.4,
      height: 6.4,
    });
    // Boarding stair truck positioned alongside the forward-left cabin door
    const stairGroup = new THREE.Group();
    stairGroup.position.set(px - 3.6, 0, pz - 7.6);
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.38, 1.9), stairMetalMat);
    base.position.set(-1.3, 0.19, 0);
    stairGroup.add(base);
    for (let s = 0; s < 8; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 1.45), stairMetalMat);
      step.position.set(-2.3 + s * 0.42, 0.32 + s * 0.33, 0);
      stairGroup.add(step);
    }
    const landing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.65), stairMetalMat);
    landing.position.set(1.02, 2.74, 0);
    stairGroup.add(landing);
    // Yellow safety handrails along both edges of the stairs
    [-0.74, 0.74].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.1, 0.08), stairRailMat);
      rail.position.set(-0.65, 2.02, rz);
      rail.rotation.z = 0.65;
      stairGroup.add(rail);
    });
    parent.add(stairGroup);

    parkedAirliners.push({
      id,
      name,
      x: px,
      y: 3.1,
      z: pz,
      yaw: Math.PI, // nose faces -Z
      doorX: px - 5.2,
      doorZ: pz - 7.6,
      liveryHex,
    });
  };

  [92, 130, 168].forEach((px, idx) => {
    const jet = new THREE.Group();
    jet.position.set(px, 3.1, -277);
    const liveryMat = new THREE.MeshStandardMaterial({ color: jetLiveryColors[idx], roughness: 0.3, metalness: 0.45 });

    const body = new THREE.Mesh(jetBodyGeo, jetWhiteMat);
    jet.add(body);
    const nose = new THREE.Mesh(jetNoseGeo, jetWhiteMat);
    nose.position.z = -13.4;
    nose.rotation.y = Math.PI;
    jet.add(nose);
    const wings = new THREE.Mesh(jetWingGeo, jetWhiteMat);
    wings.position.set(0, -0.4, -0.5);
    jet.add(wings);
    const fin = new THREE.Mesh(jetTailFinGeo, liveryMat);
    fin.position.set(0, 3.2, 9.2);
    jet.add(fin);
    const tailH = new THREE.Mesh(jetTailHGeo, liveryMat);
    tailH.position.set(0, 0.6, 9.8);
    jet.add(tailH);
    [-4.8, 4.8].forEach((ex) => {
      const eng = new THREE.Mesh(jetEngGeo, liveryMat);
      eng.position.set(ex, -1.3, -1.4);
      jet.add(eng);
    });
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 1.4), tkGlassMat);
    cockpit.position.set(0, 1.25, -10.8);
    jet.add(cockpit);
    // Visible left passenger doorway & cabin windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 1.05), jetDoorMat);
    door.position.set(-2.12, 0.25, -7.6);
    jet.add(door);
    for (let wi = -5; wi <= 6; wi += 1.4) {
      [-2.13, 2.13].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.52), tkGlassMat);
        win.position.set(wx, 0.58, wi);
        jet.add(win);
      });
    }

    apGroup.add(jet);
    addJetBoardingStairsAndCollider(apGroup, `ap_jet_${idx}`, jetNames[idx], px, -277, jetLiveryColors[idx]);
  });

  // Glowing Circular 'H' Helipad beside Terminal
  const heliPad = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11.4, 0.32, 24),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  heliPad.position.set(218, 0.16, -252);
  apGroup.add(heliPad);
  const heliRing = new THREE.Mesh(
    new THREE.RingGeometry(8.6, 9.6, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  heliRing.rotation.x = -Math.PI / 2;
  heliRing.position.set(218, 0.34, -252);
  apGroup.add(heliRing);
  const hBarL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 7.6), laneMarkMat);
  hBarL.position.set(215.4, 0.35, -252);
  apGroup.add(hBarL);
  const hBarR = hBarL.clone();
  hBarR.position.set(220.6, 0.35, -252);
  apGroup.add(hBarR);
  const hBarC = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 1.2), laneMarkMat);
  hBarC.position.set(218, 0.35, -252);
  apGroup.add(hBarC);

  group.add(apGroup);

  // =========================================================================
  // 11. NIKUNJ RESERVE BANK (Enterable Marble Hall + Steel Vault + Gold Bars!)
  // =========================================================================
  const bk = new THREE.Group();
  bk.position.set(RESERVE_BANK.centerX, 0, RESERVE_BANK.centerZ);
  const bw = RESERVE_BANK.width;
  const bd = RESERVE_BANK.depth;
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.42, metalness: 0.1 });
  const darkMarbleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.35 });
  const vaultSteelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.28, metalness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.9, emissive: 0x854d0e, emissiveIntensity: 0.25 });
  const cashGreenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 });

  // Polished Marble Floor & Grand Steps
  const bkFloor = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.24, bd), marbleMat);
  bkFloor.position.y = 0.12;
  bk.add(bkFloor);
  const bkStep = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 4.2), darkMarbleMat);
  bkStep.position.set(0, 0.07, bd / 2 + 2.0);
  bk.add(bkStep);

  // Solid Outer Walls with WIDE 9m walk-in front doorway!
  const bkH = 10.5;
  const addBkWall = (lx: number, lz: number, lw: number, ld: number, mat = marbleMat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(lw, bkH, ld), mat);
    m.position.set(lx, bkH / 2, lz);
    bk.add(m);
    colliders.push({
      minX: RESERVE_BANK.centerX + lx - lw / 2,
      maxX: RESERVE_BANK.centerX + lx + lw / 2,
      minZ: RESERVE_BANK.centerZ + lz - ld / 2,
      maxZ: RESERVE_BANK.centerZ + lz + ld / 2,
      height: bkH,
    });
  };
  addBkWall(0, -bd / 2 + 0.6, bw, 1.2); // Back wall
  addBkWall(-bw / 2 + 0.6, 0, 1.2, bd); // Left wall
  addBkWall(bw / 2 - 0.6, 0, 1.2, bd); // Right wall
  addBkWall(-9.4, bd / 2 - 0.6, 9.2, 1.2); // Front Left (gap -4.8..+4.8 open!)
  addBkWall(9.4, bd / 2 - 0.6, 9.2, 1.2); // Front Right

  // Roof & Classical Gold Pediment
  const bkRoof = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.6, 1.2, bd + 2.6), darkMarbleMat);
  bkRoof.position.set(0, bkH + 0.6, 0.8);
  bk.add(bkRoof);
  const bkTrim = new THREE.Mesh(new THREE.BoxGeometry(bw + 2.0, 0.55, 0.6), goldMat);
  bkTrim.position.set(0, bkH + 0.1, bd / 2 + 2.1);
  bk.add(bkTrim);

  // 6 Tall Classical Front Marble Columns
  const colGeo = new THREE.CylinderGeometry(0.68, 0.78, bkH, 10);
  [-11.5, -7.2, -4.6, 4.6, 7.2, 11.5].forEach((cx) => {
    const col = new THREE.Mesh(colGeo, marbleMat);
    col.position.set(cx, bkH / 2, bd / 2 + 1.6);
    bk.add(col);
  });

  const bkTex = makeBoardTex('NIKUNJ RESERVE BANK', 'VAULT ROOM OPEN · HEIST CHALLENGE', '#0b1420', '#facc15', '#4ade80');
  const bkSign = new THREE.Mesh(new THREE.BoxGeometry(18, 3.3, 0.5), new THREE.MeshStandardMaterial({ map: bkTex }));
  bkSign.position.set(0, bkH + 2.85, bd / 2 + 1.8);
  bk.add(bkSign);

  // Interior Teller Counter + Security Glass
  const teller = new THREE.Mesh(new THREE.BoxGeometry(16, 1.15, 1.3), counterMat);
  teller.position.set(0, 0.7, 2.2);
  bk.add(teller);
  const tellerGlass = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.4, 0.14), glassMat);
  tellerGlass.position.set(0, 1.95, 2.2);
  bk.add(tellerGlass);

  // Back Steel Vault Room + Hinged Giant Circular Vault Door!
  const vaultBackPad = new THREE.Mesh(new THREE.BoxGeometry(12, 0.18, 7.4), vaultSteelMat);
  vaultBackPad.position.set(0, 0.25, -5.8);
  bk.add(vaultBackPad);
  [-6, 6].forEach((vx) => {
    const vw = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.2, 7.6), vaultSteelMat);
    vw.position.set(vx, 3.6, -6.2);
    bk.add(vw);
  });
  const vaultRoof = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.8, 7.6), vaultSteelMat);
  vaultRoof.position.set(0, 7.2, -6.2);
  bk.add(vaultRoof);

  // Hinged circular spoked Vault Door pivot
  const vaultDoorPivot = new THREE.Group();
  vaultDoorPivot.position.set(-2.6, 2.6, -2.5);
  const vaultDoorDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.45, 20), vaultSteelMat);
  vaultDoorDisc.rotation.x = Math.PI / 2;
  vaultDoorDisc.position.set(2.6, 0, 0);
  vaultDoorPivot.add(vaultDoorDisc);
  const vaultWheel = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 8, 16), goldMat);
  vaultWheel.position.set(2.6, 0, 0.34);
  vaultDoorPivot.add(vaultWheel);
  bk.add(vaultDoorPivot);

  // Glowing Vault Gold Bars & Cash Stacks inside Vault Room!
  const goldBarGeo = new THREE.BoxGeometry(1.1, 0.48, 0.62);
  for (let gx = -3.6; gx <= 3.6; gx += 1.8) {
    for (let gy = 0; gy < 3; gy++) {
      const bar = new THREE.Mesh(goldBarGeo, goldMat);
      bar.position.set(gx, 0.62 + gy * 0.5, -7.2);
      bk.add(bar);
    }
  }
  const cashGeo = new THREE.BoxGeometry(1.2, 0.55, 0.72);
  [-2.7, 2.7].forEach((cx) => {
    const stack = new THREE.Mesh(cashGeo, cashGreenMat);
    stack.position.set(cx, 0.62, -5.6);
    bk.add(stack);
  });

  // Glowing Vault Entry Beacon Ring on floor
  const vaultRing = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 2.7, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  vaultRing.rotation.x = -Math.PI / 2;
  vaultRing.position.set(0, 0.36, -5.5);
  bk.add(vaultRing);

  group.add(bk);

  // =========================================================================
  // 12. 3 PERMANENT WALK-UP MISSION CONTACT NPCs (Go to THEM yourself!)
  // =========================================================================
  const contactBeacons: THREE.Mesh[] = [];
  const makePersonMesh = (shirtHex: string | number, pantsHex: number, vestHex?: number) => {
    const p = new THREE.Group();
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.9, 0.38),
      new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.62 })
    );
    torso.position.y = 1.25;
    p.add(torso);
    if (vestHex !== undefined) {
      const vest = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.68, 0.44),
        new THREE.MeshStandardMaterial({ color: vestHex, roughness: 0.5 })
      );
      vest.position.y = 1.28;
      p.add(vest);
    }
    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.82, 0.32),
      new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.82 })
    );
    legs.position.y = 0.41;
    p.add(legs);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skinMat);
    head.position.y = 1.94;
    p.add(head);
    return p;
  };

  MISSION_CONTACTS.forEach((mc) => {
    const grp = makePersonMesh(mc.accentHex, 0x0f172a);
    grp.position.set(mc.x, 0.1, mc.z);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.55, 24),
      new THREE.MeshBasicMaterial({ color: mc.accentHex, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    grp.add(ring);
    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color: mc.accentHex })
    );
    diamond.position.y = 3.1;
    grp.add(diamond);
    contactBeacons.push(diamond);
    group.add(grp);
  });

  // =========================================================================
  // 13. 3 FICTIONAL RIVAL SYNDICATE ENFORCERS + GETAWAY HIDEOUT ZONE
  // =========================================================================
  const rivalMap = new Map<string, { mesh: THREE.Group; baseX: number; baseZ: number; phase: number; down: boolean }>();
  const rivalTargetMarkers: THREE.Mesh[] = [];
  RIVAL_TARGETS_SPAWNS.forEach((rv, i) => {
    const m = makePersonMesh(0x1f2937, 0x111827, 0xef4444);
    m.position.set(rv.x, 0.1, rv.z);
    const marker = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.9, 6),
      new THREE.MeshBasicMaterial({ color: 0xff2222 })
    );
    marker.rotation.x = Math.PI;
    marker.position.y = 3.15;
    m.add(marker);
    rivalTargetMarkers.push(marker);
    group.add(m);
    rivalMap.set(rv.id, { mesh: m, baseX: rv.x, baseZ: rv.z, phase: i * 1.9, down: false });
  });

  // Secret Warehouse Getaway Hideout marker for escaping after Bank Heist
  const hideoutGrp = new THREE.Group();
  hideoutGrp.position.set(BANK_HEIST_HIDEOUT.x, 0.15, BANK_HEIST_HIDEOUT.z);
  const hideoutPad = new THREE.Mesh(
    new THREE.RingGeometry(4.5, 6.2, 28),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide })
  );
  hideoutPad.rotation.x = -Math.PI / 2;
  hideoutGrp.add(hideoutPad);
  const hideoutBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 48, 12),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.42 })
  );
  hideoutBeam.position.y = 24;
  hideoutGrp.add(hideoutBeam);
  hideoutGrp.visible = false;
  group.add(hideoutGrp);

  let targetVaultOpen = 0;
  let currentVaultOpen = 0;

  const setVaultOpen = (openFrac: number) => {
    targetVaultOpen = Math.max(0, Math.min(1, openFrac));
  };

  const setRivalDown = (id: string, down: boolean) => {
    const r = rivalMap.get(id);
    if (!r) return;
    r.down = down;
    r.mesh.visible = !down;
  };

  const getRivalWorldPos = (id: string): { x: number; z: number } | null => {
    const r = rivalMap.get(id);
    if (!r || r.down) return null;
    return { x: r.mesh.position.x, z: r.mesh.position.z };
  };

  const setHideoutVisible = (visible: boolean) => {
    hideoutGrp.visible = visible;
  };

  // Bank ATM kiosks along the front marble facade
  const atmBodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 });
  const atmScreenMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  [-12.2, 12.2].forEach((ax) => {
    const atm = new THREE.Group();
    atm.position.set(ax, 1.35, bd / 2 + 0.35);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.9), atmBodyMat);
    atm.add(body);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.08), atmScreenMat);
    scr.position.set(0, 0.35, 0.46);
    atm.add(scr);
    bk.add(atm);
  });

  // =========================================================================
  // 14. NIKUNJ MULTI-SPECIALITY HOSPITAL (-162, 32) — Enter to restore 100 HP!
  // =========================================================================
  const hosp = new THREE.Group();
  hosp.position.set(HOSPITAL_COMPLEX.centerX, 0, HOSPITAL_COMPLEX.centerZ);
  const hw = HOSPITAL_COMPLEX.width;
  const hd = HOSPITAL_COMPLEX.depth;
  const hospWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, metalness: 0.1 });
  const hospTealMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.35, metalness: 0.25 });
  const redCrossMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const healGlowMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide });

  const hFloor = new THREE.Mesh(new THREE.BoxGeometry(hw + 6, 0.24, hd + 8), concreteMat);
  hFloor.position.y = 0.12;
  hosp.add(hFloor);
  // Main 3-storey white hospital tower (back section) + open ground floor lobby!
  const hMain = new THREE.Mesh(new THREE.BoxGeometry(hw, 17, hd * 0.68), hospWhiteMat);
  hMain.position.set(0, 8.5, -hd * 0.16);
  hosp.add(hMain);
  const hBand = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.5, 1.4, hd * 0.7), hospTealMat);
  hBand.position.set(0, 15.8, -hd * 0.16);
  hosp.add(hBand);
  // Glass canopy over wide walk-in Emergency lobby
  const hCanopy = new THREE.Mesh(new THREE.BoxGeometry(18, 0.7, 9), hospTealMat);
  hCanopy.position.set(0, 5.2, hd * 0.34);
  hosp.add(hCanopy);
  [-7.5, 7.5].forEach((cx) => {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 5.2, 8), steelRailMat);
    pil.position.set(cx, 2.6, hd * 0.48);
    hosp.add(pil);
  });
  // Giant glowing Red '+' Cross emblem above entrance
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 0.4), redCrossMat);
  crossV.position.set(0, 11.4, hd * 0.19);
  hosp.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.4, 0.4), redCrossMat);
  crossH.position.set(0, 11.4, hd * 0.19);
  hosp.add(crossH);
  const hTex = makeBoardTex('NIKUNJ HOSPITAL', '24x7 EMERGENCY · FULL 100 HP HEAL', '#062022', '#ffffff', '#22c55e');
  const hSign = new THREE.Mesh(new THREE.BoxGeometry(22, 3.6, 0.5), new THREE.MeshStandardMaterial({ map: hTex }));
  hSign.position.set(0, 19.0, hd * 0.18);
  hosp.add(hSign);
  // Glowing green heal zone ring at the open lobby
  const hRing = new THREE.Mesh(new THREE.RingGeometry(4.2, 5.2, 24), healGlowMat);
  hRing.rotation.x = -Math.PI / 2;
  hRing.position.set(0, 0.32, hd * 0.36);
  hosp.add(hRing);
  // Parked White Ambulance outside Hospital
  const amb = new THREE.Group();
  amb.position.set(11.5, 0.25, hd * 0.42);
  const ambBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.3, 5.8), hospWhiteMat);
  ambBody.position.y = 1.4;
  amb.add(ambBody);
  const ambStripe = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.42, 5.85), redCrossMat);
  ambStripe.position.y = 1.3;
  amb.add(ambStripe);
  const ambLight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.45), sirenBlueMat);
  ambLight.position.set(0, 2.72, 1.8);
  amb.add(ambLight);
  hosp.add(amb);
  group.add(hosp);
  // Solid Hospital Building Colliders (back tower & side walls solid, front open lobby walkable!)
  colliders.push({
    minX: HOSPITAL_COMPLEX.centerX - hw * 0.5,
    maxX: HOSPITAL_COMPLEX.centerX + hw * 0.5,
    minZ: HOSPITAL_COMPLEX.centerZ - hd * 0.5,
    maxZ: HOSPITAL_COMPLEX.centerZ + hd * 0.18,
    height: 18,
  });
  colliders.push({
    minX: HOSPITAL_COMPLEX.centerX + 9.8,
    maxX: HOSPITAL_COMPLEX.centerX + 13.2,
    minZ: HOSPITAL_COMPLEX.centerZ + hd * 0.42 - 3.1,
    maxZ: HOSPITAL_COMPLEX.centerZ + hd * 0.42 + 3.1,
    height: 3,
  });
  parkedVehicles.push({
    id: 'hosp_amb_main',
    name: 'Emergency Ambulance',
    kind: 'ambulance',
    x: HOSPITAL_COMPLEX.centerX + 11.5,
    z: HOSPITAL_COMPLEX.centerZ + hd * 0.42,
    yaw: 0,
    radius: 3.1,
    colorHex: 0xf8fafc,
  });

  // =========================================================================
  // 15. GRAND NIKUNJ CINEMA HALL (165, -176) — Watch 5-Minute Movies!
  // =========================================================================
  const cin = new THREE.Group();
  cin.position.set(CINEMA_HALL_COMPLEX.centerX, 0, CINEMA_HALL_COMPLEX.centerZ);
  const cinMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.42, metalness: 0.35 });
  const cinGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.72 });
  const cinRed = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.65 });
  const cinBox = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 20), cinMat);
  cinBox.position.y = 7;
  cin.add(cinBox);
  const cinTrim = new THREE.Mesh(new THREE.BoxGeometry(30.8, 0.75, 20.8), cinGold);
  cinTrim.position.y = 14.1;
  cin.add(cinTrim);
  const cinCarpet = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.12, 8), cinRed);
  cinCarpet.position.set(0, 0.08, 13.5);
  cin.add(cinCarpet);
  const cinTex = makeBoardTex('NIKUNJ CINEMA HALL', '5-MIN MOVIES · PRESS ENTER TO WATCH', '#1a0624', '#facc15', '#f472b6');
  const cinSign = new THREE.Mesh(new THREE.BoxGeometry(22, 4.2, 0.6), new THREE.MeshStandardMaterial({ map: cinTex }));
  cinSign.position.set(0, 11.2, 10.3);
  cin.add(cinSign);
  const cinRing = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.6, 24), new THREE.MeshBasicMaterial({ color: 0xf472b6, side: THREE.DoubleSide }));
  cinRing.rotation.x = -Math.PI / 2;
  cinRing.position.set(0, 0.18, 14.5);
  cin.add(cinRing);
  group.add(cin);
  // Solid Cinema Hall Walls (no walking through!)
  colliders.push({
    minX: CINEMA_HALL_COMPLEX.centerX - 15.2,
    maxX: CINEMA_HALL_COMPLEX.centerX + 15.2,
    minZ: CINEMA_HALL_COMPLEX.centerZ - 10.2,
    maxZ: CINEMA_HALL_COMPLEX.centerZ + 10.2,
    height: 15,
  });

  // =========================================================================
  // 16. ARMY TANKS, MILITARY HELICOPTER & BORDER SECURITY CHECKPOSTS
  // =========================================================================
  const tankSteelMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.72, metalness: 0.35 });
  const tankTreadMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.92 });
  const makeArmyTank = (x: number, z: number, rotY: number) => {
    const tk = new THREE.Group();
    tk.position.set(x, 0, z);
    tk.rotation.y = rotY;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.35, 6.4), tankSteelMat);
    hull.position.y = 1.05;
    tk.add(hull);
    [-1.75, 1.75].forEach((tx) => {
      const tr = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 6.7), tankTreadMat);
      tr.position.set(tx, 0.55, 0);
      tk.add(tr);
    });
    const turret = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 2.8), armyOliveMat);
    turret.position.set(0, 2.2, -0.3);
    tk.add(turret);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.6, 8), tankTreadMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 2.25, 3.0);
    tk.add(barrel);
    group.add(tk);
    // Solid Tank Collider + Enterable as drivable Army Tank!
    colliders.push({ minX: x - 2.3, maxX: x + 2.3, minZ: z - 2.3, maxZ: z + 2.3, height: 3.2 });
    parkedVehicles.push({
      id: `army_tank_${Math.round(x)}_${Math.round(z)}`,
      name: 'Army Battle Tank',
      kind: 'tank',
      x,
      z,
      yaw: rotY,
      radius: 3.4,
      colorHex: 0x365314,
    });
  };
  makeArmyTank(46, -30, -0.45);
  makeArmyTank(-348, -334, 0.85);
  makeArmyTank(-362, -342, 0.65);

  // Military Helicopter parked near Central Military Base with spinning rotor!
  const milHeli = new THREE.Group();
  milHeli.position.set(-342, 0.2, -360);
  milHeli.rotation.y = 0.6;
  const mhBody = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.4, 8.2), tankSteelMat);
  mhBody.position.y = 2.0;
  milHeli.add(mhBody);
  const mhGlass = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.2), tkGlassMat);
  mhGlass.position.set(0, 2.25, 3.6);
  milHeli.add(mhGlass);
  const mhTail = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 6.2), armyDarkMat);
  mhTail.position.set(0, 2.3, -6.5);
  milHeli.add(mhTail);
  [-1.3, 1.3].forEach((sx) => {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 6.8), tankTreadMat);
    skid.position.set(sx, 0.2, 0.2);
    milHeli.add(skid);
  });
  const mhRotorPivot = new THREE.Group();
  mhRotorPivot.position.set(0, 3.45, 0.2);
  const bladeA = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.14, 0.55), tankTreadMat);
  const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 11.6), tankTreadMat);
  mhRotorPivot.add(bladeA, bladeB);
  milHeli.add(mhRotorPivot);
  group.add(milHeli);
  colliders.push({ minX: -346, maxX: -338, minZ: -365, maxZ: -355, height: 3.8 });

  // Border Security Force Checkpost Gates across East & North highway exits
  const bsfSignTex = makeBoardTex('BORDER SECURITY POST', 'BSF CHECKPOINT · ID & CONVOY PASS', '#16210c', '#fef08a', '#84cc16');
  const bsfSignMat = new THREE.MeshStandardMaterial({ map: bsfSignTex });
  [
    { x: 492, z: 0, rotY: Math.PI / 2 },
    { x: 0, z: -362, rotY: 0 },
  ].forEach((bp) => {
    const gate = new THREE.Group();
    gate.position.set(bp.x, 0, bp.z);
    gate.rotation.y = bp.rotY;
    [-11.5, 11.5].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.4, 9.5, 2.4), armyDarkMat);
      col.position.set(px, 4.75, 0);
      gate.add(col);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(25, 2.6, 1.4), bsfSignMat);
    beam.position.set(0, 9.6, 0);
    gate.add(beam);
    const booth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.4, 3.6), armyOliveMat);
    booth.position.set(-14.2, 1.7, 0);
    gate.add(booth);
    group.add(gate);
  });

  // =========================================================================
  // 17. 150 CONNECTED OUTER CITIES (InstancedMesh = 2 Draw Calls Total!)
  // =========================================================================
  const totalOuterTowers = GENERATED_EXPANSION_CITIES.reduce((s, c) => s + c.towerCount, 0);
  const extTowerGeo = new THREE.BoxGeometry(1, 1, 1);
  const extTowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.35 });
  const extTowers = new THREE.InstancedMesh(extTowerGeo, extTowerMat, totalOuterTowers);

  const extPadGeo = new THREE.BoxGeometry(74, 0.24, 74);
  const extPadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
  const extPads = new THREE.InstancedMesh(extPadGeo, extPadMat, GENERATED_EXPANSION_CITIES.length);

  const instObj = new THREE.Object3D();
  const instCol = new THREE.Color();
  let tIdx = 0;
  GENERATED_EXPANSION_CITIES.forEach((c, ci) => {
    instObj.position.set(c.centerX, 0.08, c.centerZ);
    instObj.rotation.set(0, 0, 0);
    instObj.scale.set(1, 1, 1);
    instObj.updateMatrix();
    extPads.setMatrixAt(ci, instObj.matrix);

    for (let k = 0; k < c.towerCount; k++) {
      const ang = (k / c.towerCount) * Math.PI * 2 + ci * 0.4;
      const dist = 16 + (k % 2) * 12;
      const tw = 10 + ((ci + k * 3) % 8);
      const td = 10 + ((ci * 2 + k) % 8);
      const th = 22 + ((ci * 7 + k * 19) % 72);
      instObj.position.set(c.centerX + Math.cos(ang) * dist, th * 0.5, c.centerZ + Math.sin(ang) * dist);
      instObj.scale.set(tw, th, td);
      instObj.updateMatrix();
      extTowers.setMatrixAt(tIdx, instObj.matrix);
      instCol.setHex(k === 0 ? c.accentHex : (k % 2 === 0 ? 0x64748b : 0x94a3b8));
      extTowers.setColorAt(tIdx, instCol);
      tIdx++;
    }
  });
  extPads.instanceMatrix.needsUpdate = true;
  extPads.computeBoundingSphere();
  extTowers.instanceMatrix.needsUpdate = true;
  if (extTowers.instanceColor) extTowers.instanceColor.needsUpdate = true;
  extTowers.computeBoundingSphere();
  group.add(extPads);
  group.add(extTowers);

  // =========================================================================
  // 18. CHRISTMAS DECORATIONS, LIVE JET, INDIAN MARKET, ARMY TRUCK & POLICE FLEET
  // =========================================================================
  const xmasPineMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.82 });
  const xmasTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  const xmasStarMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const xmasBulbRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const xmasBulbGoldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const xmasBulbCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const xmasBulbGeo = new THREE.SphereGeometry(0.28, 6, 6);

  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.55, metalness: 0.04 });
  const giftRedMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 });
  const giftGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.3 });
  const giftBlueMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.42 });

  const makeChristmasTree = (tx: number, tz: number, scale = 1.0) => {
    const t = new THREE.Group();
    t.position.set(tx, 0, tz);
    t.scale.setScalar(scale);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 2.2, 8), xmasTrunkMat);
    trunk.position.y = 1.1;
    t.add(trunk);
    const tiers = [
      { r: 4.2, h: 4.8, y: 4.0 },
      { r: 3.1, h: 4.2, y: 7.0 },
      { r: 2.0, h: 3.6, y: 9.8 },
    ];
    tiers.forEach((tr, idx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(tr.r, tr.h, 10), xmasPineMat);
      cone.position.y = tr.y;
      t.add(cone);
      // Crisp white snow cap frosting on each pine tier!
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(tr.r * 0.72, tr.h * 0.42, 10), snowCapMat);
      snowCap.position.y = tr.y + tr.h * 0.28;
      t.add(snowCap);
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2 + idx * 0.6;
        const mat = (b + idx) % 3 === 0 ? xmasBulbRedMat : (b + idx) % 3 === 1 ? xmasBulbGoldMat : xmasBulbCyanMat;
        const bulb = new THREE.Mesh(xmasBulbGeo, mat);
        bulb.position.set(Math.cos(ang) * (tr.r * 0.85), tr.y - 1.2, Math.sin(ang) * (tr.r * 0.85));
        t.add(bulb);
      }
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), xmasStarMat);
    star.position.y = 12.1;
    t.add(star);
    // Wrapped Christmas Gift Boxes underneath the tree
    const gifts: Array<[number, number, number, THREE.Material]> = [
      [-1.7, 0.55, 1.3, giftRedMat],
      [1.8, 0.45, 0.9, giftGoldMat],
      [0.1, 0.5, -1.9, giftBlueMat],
    ];
    gifts.forEach(([gx, gy, gz, gMat]) => {
      const gift = new THREE.Mesh(new THREE.BoxGeometry(1.1, gy * 2, 1.1), gMat);
      gift.position.set(gx, gy, gz);
      t.add(gift);
    });
    group.add(t);
    // Solid trunk collider so player cannot walk straight through the tree
    colliders.push({
      minX: tx - 0.95 * scale,
      maxX: tx + 0.95 * scale,
      minZ: tz - 0.95 * scale,
      maxZ: tz + 0.95 * scale,
      height: 12 * scale,
    });
  };
  // Giant Snow-Frosted Christmas Trees placed across city plazas, sidewalks & landmarks (strictly off roads!)
  [
    [0, 6, 1.35],
    [13.8, 13.8, 0.85],
    [-13.8, 13.8, 0.85],
    [13.8, -13.8, 0.85],
    [-13.8, -13.8, 0.85],
    [38, 12, 1.1],
    [-38, -12, 1.05],
    [106, -178, 1.15],
    [108, -24, 1.05],
    [-250, 96, 1.0],
    [-286, 62, 0.9],
    [-106, 82, 0.95],
    [94, 112, 0.9],
    [54, -220, 1.15],
    [198, -220, 1.1],
    [-58, 42, 0.9],
    [262, 66, 0.95],
    [560, -16, 1.15],
    [680, -16, 1.05],
    [630, -64, 1.05],
  ].forEach(([tx, tz, sc]) => makeChristmasTree(tx, tz, sc));

  // Sleek Modern Sidewalk Lamp Posts (all road-blocking middle-of-road pipes REMOVED!)
  const sleekLampPoleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.82 });
  const sleekLampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
  const makeSleekLamp = (lx: number, lz: number, rotY = 0) => {
    const l = new THREE.Group();
    l.position.set(lx, 0, lz);
    l.rotation.y = rotY;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.7, 10), sleekLampPoleMat);
    base.position.y = 0.35;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 6.2, 10), sleekLampPoleMat);
    shaft.position.y = 3.5;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.55), sleekLampPoleMat);
    arm.position.set(0, 6.6, 0.7);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.82), sleekLampPoleMat);
    hood.position.set(0, 6.52, 1.38);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.64), sleekLampGlowMat);
    bulb.position.set(0, 6.42, 1.38);
    l.add(base, shaft, arm, hood, bulb);
    group.add(l);
  };
  [
    [-17.6, -17.6, Math.PI * 0.25],
    [17.6, -17.6, -Math.PI * 0.25],
    [-17.6, 17.6, Math.PI * 0.75],
    [17.6, 17.6, -Math.PI * 0.75],
    [-33.5, 17.5, Math.PI / 2],
    [33.5, 17.5, -Math.PI / 2],
    [-33.5, -17.5, Math.PI / 2],
    [33.5, -17.5, -Math.PI / 2],
    [94, -22, 0],
    [122, -22, 0],
    [-250, 104, Math.PI],
    [-286, 104, Math.PI],
  ].forEach(([lx, lz, a]) => makeSleekLamp(lx, lz, a));

  // Live Animated Passenger Airliner (Takeoff -> Climb -> Bank -> Landing!)
  const liveJet = new THREE.Group();
  const ljMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.4 });
  const ljTailMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.5 });
  const ljBody = new THREE.Mesh(jetBodyGeo, ljMat);
  liveJet.add(ljBody);
  const ljNose = new THREE.Mesh(jetNoseGeo, ljMat);
  ljNose.position.z = 13.4;
  liveJet.add(ljNose);
  const ljWings = new THREE.Mesh(jetWingGeo, ljMat);
  ljWings.position.set(0, -0.3, 0.5);
  liveJet.add(ljWings);
  const ljFin = new THREE.Mesh(jetTailFinGeo, ljTailMat);
  ljFin.position.set(0, 3.2, -9.2);
  liveJet.add(ljFin);
  const ljTailH = new THREE.Mesh(jetTailHGeo, ljTailMat);
  ljTailH.position.set(0, 0.6, -9.8);
  liveJet.add(ljTailH);
  liveJet.scale.setScalar(1.22);
  group.add(liveJet);

  // Military Base Barracks, Control Watchtower & Heavy Army Cargo Truck (-355, -345)
  const barracks = new THREE.Mesh(new THREE.BoxGeometry(24, 6.8, 12), armyOliveMat);
  barracks.position.set(-376, 3.4, -348);
  group.add(barracks);
  colliders.push({ minX: -388, maxX: -364, minZ: -354, maxZ: -342, height: 7.2 });
  const armyTower = new THREE.Mesh(new THREE.BoxGeometry(4.5, 19, 4.5), armyDarkMat);
  armyTower.position.set(-330, 9.5, -340);
  group.add(armyTower);
  colliders.push({ minX: -332.4, maxX: -327.6, minZ: -342.4, maxZ: -337.6, height: 19.5 });
  const armyTruck = new THREE.Group();
  armyTruck.position.set(-356, 0, -326);
  const atChassis = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 8.8), armyDarkMat);
  atChassis.position.y = 1.4;
  const atCargo = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.8, 5.8), armyOliveMat);
  atCargo.position.set(0, 3.2, -1.2);
  const atCab = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.3, 2.6), armyOliveMat);
  atCab.position.set(0, 2.9, 3.0);
  armyTruck.add(atChassis, atCargo, atCab);
  group.add(armyTruck);
  colliders.push({ minX: -358.2, maxX: -353.8, minZ: -330.8, maxZ: -321.2, height: 4.6 });
  parkedVehicles.push({
    id: 'army_cargo_truck',
    name: 'Army Cargo Truck',
    kind: 'army_truck',
    x: -356,
    z: -326,
    yaw: 0,
    radius: 3.9,
    colorHex: 0x3f6212,
  });

  // Parked Police Patrol Cars & Police Motorcycles outside Police Branch & HQ
  const makePoliceCar = (px: number, pz: number, rotY: number) => {
    const pc = new THREE.Group();
    pc.position.set(px, 0.1, pz);
    pc.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.9, 4.5), policeWallMat);
    body.position.y = 0.72;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 2.1), policeTrimMat);
    roof.position.set(0, 1.42, -0.2);
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.3), sirenRedMat);
    rBar.position.set(-0.35, 1.85, -0.2);
    const bBar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 0.3), sirenBlueMat);
    bBar.position.set(0.35, 1.85, -0.2);
    pc.add(body, roof, rBar, bBar);
    group.add(pc);
    colliders.push({ minX: px - 1.5, maxX: px + 1.5, minZ: pz - 2.3, maxZ: pz + 2.3, height: 2.1 });
    parkedVehicles.push({
      id: `police_car_${Math.round(px)}_${Math.round(pz)}`,
      name: 'Police Patrol Car',
      kind: 'police',
      x: px,
      z: pz,
      yaw: rotY,
      radius: 2.6,
      colorHex: 0x1d4ed8,
    });
  };
  makePoliceCar(-46, 48, 0);
  makePoliceCar(-38, 48, 0);
  makePoliceCar(-168, -118, Math.PI / 2);
  makePoliceCar(-182, -118, Math.PI / 2);

  // Parked Police Motorcycles
  [-52, -49].forEach((mx) => {
    const moto = new THREE.Group();
    moto.position.set(mx, 0.1, 46);
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 2.2), policeWallMat);
    mBody.position.y = 0.75;
    const mSiren = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.22), sirenBlueMat);
    mSiren.position.set(0, 1.25, -0.8);
    moto.add(mBody, mSiren);
    group.add(moto);
    colliders.push({ minX: mx - 0.55, maxX: mx + 0.55, minZ: 44.8, maxZ: 47.2, height: 1.5 });
  });

  // Massive Indian Shopping Market Building (108, -44) — cleanly off all roads!
  const mkt = new THREE.Group();
  mkt.position.set(108, 0, -44);
  const mktFloor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.22, 24), concreteMat);
  mktFloor.position.y = 0.11;
  mkt.add(mktFloor);
  const mktRoof = new THREE.Mesh(new THREE.BoxGeometry(36.5, 0.8, 22), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 }));
  mktRoof.position.set(0, 7.6, -1);
  mkt.add(mktRoof);
  const mktTex = makeBoardTex('GRAND INDIAN MARKET', 'IDLI · DOSA · VEG · NON-VEG · SWEETS', '#271204', '#fef08a', '#fb923c');
  const mktSign = new THREE.Mesh(new THREE.BoxGeometry(24, 3.8, 0.5), new THREE.MeshStandardMaterial({ map: mktTex }));
  mktSign.position.set(0, 10.2, 10.2);
  mkt.add(mktSign);
  const stallColors = [0xf59e0b, 0x22c55e, 0xef4444, 0xf472b6, 0x38bdf8];
  stallColors.forEach((sc, i) => {
    const sx = -12.5 + i * 6.2;
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.2, 3.2), counterMat);
    counter.position.set(sx, 0.72, 2.2);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 4.2), new THREE.MeshStandardMaterial({ color: sc, roughness: 0.55 }));
    awning.position.set(sx, 4.1, 2.8);
    mkt.add(counter, awning);
    const keeper = makePersonMesh(sc, 0x1e293b);
    keeper.position.set(sx, 0.12, -0.4);
    mkt.add(keeper);
    colliders.push({ minX: 108 + sx - 2.4, maxX: 108 + sx + 2.4, minZ: -44 + 0.6, maxZ: -44 + 3.8, height: 1.5 });
  });
  group.add(mkt);

  // Separate Green-Lawn Luxury Bungalow / Mansion & Residential Houses (far off all roads!)
  const villa = new THREE.Group();
  villa.position.set(-106, 0, 98);
  const vWall = new THREE.Mesh(new THREE.BoxGeometry(22, 9.5, 16), hospWhiteMat);
  vWall.position.y = 4.75;
  const vRoof = new THREE.Mesh(new THREE.BoxGeometry(24, 1.1, 18), cinGold);
  vRoof.position.y = 9.8;
  const vPool = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 5.5), new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.1, metalness: 0.35 }));
  vPool.position.set(0, 0.14, 11.5);
  villa.add(vWall, vRoof, vPool);
  group.add(villa);
  colliders.push({ minX: -117, maxX: -95, minZ: 90, maxZ: 106, height: 10.5 });

  // 5 Separate Standalone Houses on Snowy Winter Plots (zero overlap, far from roads!)
  const houseRoofPalette = [0xdc2626, 0x0284c7, 0xd97706, 0x059669, 0x7c3aed];
  [
    [-268, 128],
    [-216, 124],
    [-106, 130],
    [108, 96],
    [108, 130],
  ].forEach(([hx, hz], idx) => {
    const h = new THREE.Group();
    h.position.set(hx, 0, hz);
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.14, 20),
      new THREE.MeshStandardMaterial({ color: 0xeef5fc, roughness: 0.72 })
    );
    lawn.position.y = 0.04;
    const body = new THREE.Mesh(new THREE.BoxGeometry(13, 6.2, 10), hospWhiteMat);
    body.position.y = 3.1;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(9.8, 3.6, 4),
      new THREE.MeshStandardMaterial({ color: houseRoofPalette[idx % houseRoofPalette.length], roughness: 0.55 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 8.0;
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.1, 0.25), xmasTrunkMat);
    door.position.set(0, 1.55, 5.1);
    h.add(lawn, body, roof, door);
    group.add(h);
    colliders.push({ minX: hx - 6.6, maxX: hx + 6.6, minZ: hz - 5.1, maxZ: hz + 5.1, height: 9.8 });
  });

  // =========================================================================
  // 19. MEGA UPDATE 2.0: GREEN GARDENS, 7 AMBULANCES (AUTO-DISPATCH),
  //     10 AIRLINERS + BUSES, GIANT TRUCKS, EXPANDED MARKET & FOOTPATH PEOPLE
  // =========================================================================

  // (A) Lush Instanced Green Park Trees & Flower Shrubs flanking open lawns (clear of roads!)
  const treeCoords: Array<[number, number, number]> = [];
  for (let gx = -260; gx <= 260; gx += 42) {
    for (let gz = -200; gz <= 260; gz += 44) {
      // Strictly keep core downtown ring, roads, airport, river & hospital pads clear
      if (Math.abs(gx) < 88 && Math.abs(gz) < 84) continue;
      if (Math.abs(gx % 160) < 22 || Math.abs(gz % 160) < 22) continue;
      if (gx > 20 && gx < 280 && gz < -215) continue;
      if (gx > 200 && gx < 252 && gz > 50 && gz < 100) continue;
      if (gx < -225 && gx > -305 && gz > 48 && gz < 145) continue; // Hospital & West Houses
      if (gx > 82 && gx < 136 && gz > -220 && gz < -172) continue; // Cinema Hall
      if (gx > 82 && gx < 136 && gz > -90 && gz < 148) continue; // Market & East Houses
      treeCoords.push([gx + ((gz * 7) % 9), gz + ((gx * 3) % 9), 0.9 + (Math.abs(gx + gz) % 5) * 0.14]);
    }
  }
  if (treeCoords.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.32, 0.45, 3.2, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const canopyGeo = new THREE.SphereGeometry(2.35, 8, 6);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x2f8f34, roughness: 0.85 });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length);
    const tObj = new THREE.Object3D();
    const tCol = new THREE.Color();
    treeCoords.forEach(([tx, tz, sc], i) => {
      tObj.position.set(tx, 1.6 * sc, tz);
      tObj.scale.setScalar(sc);
      tObj.updateMatrix();
      trunks.setMatrixAt(i, tObj.matrix);
      tObj.position.set(tx, 4.1 * sc, tz);
      tObj.scale.set(sc * 1.15, sc * 0.95, sc * 1.15);
      tObj.updateMatrix();
      canopies.setMatrixAt(i, tObj.matrix);
      tCol.setHex(i % 2 === 0 ? 0xeef5fc : 0xdbeafe);
      canopies.setColorAt(i, tCol);
    });
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    group.add(trunks, canopies);
  }

  // (B) 7 Detailed Emergency Ambulances around Hospital + Auto-Dispatch Rescue AI!
  const ambFleet: Array<{
    group: THREE.Group;
    homeX: number;
    homeZ: number;
    sirenR: THREE.MeshBasicMaterial;
    sirenB: THREE.MeshBasicMaterial;
  }> = [];
  const ambHomeSlots: Array<[number, number, number]> = [
    [-248, 92, 0],
    [-256, 92, 0],
    [-264, 96, Math.PI / 2],
    [-272, 96, Math.PI / 2],
    [-280, 92, 0],
    [-288, 88, -Math.PI / 2],
    [-246, 76, Math.PI / 2],
  ];
  const ambWheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.35, 10);
  ambWheelGeo.rotateZ(Math.PI / 2);
  ambHomeSlots.forEach(([ax, az, rotY]) => {
    const a = new THREE.Group();
    a.position.set(ax, 0.14, az);
    a.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.35, 6.2), hospWhiteMat);
    body.position.y = 1.45;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.42, 6.26), redCrossMat);
    stripe.position.y = 1.3;
    const crossA = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.85, 0.25), redCrossMat);
    crossA.position.set(0, 1.9, -0.4);
    const crossB = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 0.85), redCrossMat);
    crossB.position.set(0, 1.9, -0.4);
    const sr = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const sb = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const lR = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.4), sr);
    lR.position.set(-0.55, 2.78, 1.9);
    const lB = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.4), sb);
    lB.position.set(0.55, 2.78, 1.9);
    a.add(body, stripe, crossA, crossB, lR, lB);
    [[-1.25, 1.85], [1.25, 1.85], [-1.25, -1.85], [1.25, -1.85]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(ambWheelGeo, tankTreadMat);
      w.position.set(wx, 0.45, wz);
      a.add(w);
    });
    group.add(a);
    ambFleet.push({ group: a, homeX: ax, homeZ: az, sirenR: sr, sirenB: sb });
    colliders.push({ minX: ax - 2.2, maxX: ax + 2.2, minZ: az - 3.2, maxZ: az + 3.2, height: 3.1 });
    parkedVehicles.push({
      id: `ambulance_${Math.round(ax)}_${Math.round(az)}`,
      name: 'Hospital Ambulance',
      kind: 'ambulance',
      x: ax,
      z: az,
      yaw: rotY,
      radius: 3.2,
      colorHex: 0xf8fafc,
    });
  });

  let rescueAmbState: 'idle' | 'to_player' | 'wait' | 'returning' = 'idle';
  let rescueTargetX = 0;
  let rescueTargetZ = 0;
  let rescueWaitTimer = 0;

  const dispatchAmbulance = (targetX: number, targetZ: number) => {
    if (rescueAmbState === 'to_player' || rescueAmbState === 'wait') {
      rescueTargetX = targetX;
      rescueTargetZ = targetZ;
      return;
    }
    rescueTargetX = targetX;
    rescueTargetZ = targetZ;
    rescueAmbState = 'to_player';
    rescueWaitTimer = 5.0;
  };

  // (C) Huge International Airport Expansion: +6 Parked Passenger Jets (9 parked + 1 flying = 10!), Buses & Luggage Carts
  const extraJetXs = [18, 54, 206, 244, -20, 278];
  const extraLiveries = [0x22c55e, 0xa855f7, 0xf97316, 0x06b6d4, 0xef4444, 0xfacc15];
  const extraJetNames = [
    'Emerald Air 401',
    'Royal Jet 402',
    'Surya Air 403',
    'Glacier Express 404',
    'Capital Jet 405',
    'GoldWing 406',
  ];
  extraJetXs.forEach((px, idx) => {
    const pz = idx % 2 === 0 ? -277 : -314;
    const jet = new THREE.Group();
    jet.position.set(px, 3.1, pz);
    const lMat = new THREE.MeshStandardMaterial({ color: extraLiveries[idx], roughness: 0.3, metalness: 0.45 });
    const b = new THREE.Mesh(jetBodyGeo, jetWhiteMat);
    const n = new THREE.Mesh(jetNoseGeo, jetWhiteMat);
    n.position.z = -13.4;
    n.rotation.y = Math.PI;
    const w = new THREE.Mesh(jetWingGeo, jetWhiteMat);
    w.position.set(0, -0.4, -0.5);
    const f = new THREE.Mesh(jetTailFinGeo, lMat);
    f.position.set(0, 3.2, 9.2);
    const tailH = new THREE.Mesh(jetTailHGeo, lMat);
    tailH.position.set(0, 0.6, 9.8);
    [-4.8, 4.8].forEach((ex) => {
      const eng = new THREE.Mesh(jetEngGeo, lMat);
      eng.position.set(ex, -1.3, -1.4);
      jet.add(eng);
    });
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 1.4), tkGlassMat);
    cockpit.position.set(0, 1.25, -10.8);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 1.05), jetDoorMat);
    door.position.set(-2.12, 0.25, -7.6);
    jet.add(b, n, w, f, tailH, cockpit, door);
    group.add(jet);
    addJetBoardingStairsAndCollider(group, `extra_jet_${idx}`, extraJetNames[idx], px, pz, extraLiveries[idx]);
  });

  // 3 Yellow Airport Shuttle Buses & 4 Luggage Towing Carts
  const busYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.25 });
  const luggageMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.55 });
  [84, 130, 176].forEach((bx, i) => {
    const bus = new THREE.Group();
    bus.position.set(bx, 0.2, -234);
    bus.rotation.y = Math.PI / 2;
    const bBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 8.8), busYellowMat);
    bBody.position.y = 1.6;
    bus.add(bBody);
    group.add(bus);

    const cart = new THREE.Group();
    cart.position.set(bx + 12, 0.15, -264 + i * 2);
    const cBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 3.8), tankTreadMat);
    cBase.position.y = 0.55;
    const bag = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 2.2), luggageMat);
    bag.position.y = 1.25;
    cart.add(cBase, bag);
    group.add(cart);
  });

  // (D) Giant Long Heavy-Duty Semi-Trailer Container Trucks & Chrome Fuel Tankers along Highway Edge
  const makeMegaTruck = (tx: number, tz: number, rotY: number, isTanker: boolean, colorHex: number) => {
    const mt = new THREE.Group();
    mt.position.set(tx, 0.1, tz);
    mt.rotation.y = rotY;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 3.6), new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.45 }));
    cab.position.set(0, 2.3, 6.2);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.75, 16.2), tankTreadMat);
    chassis.position.set(0, 1.15, -0.4);
    mt.add(cab, chassis);
    if (isTanker) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 12.2, 14), steelRailMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(0, 3.2, -1.9);
      mt.add(tank);
    } else {
      const box = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.8, 12.6), new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.48 }));
      box.position.set(0, 3.45, -1.9);
      mt.add(box);
    }
    [-6.2, -4.1, 1.8, 6.0].forEach((wz) => {
      [-1.7, 1.7].forEach((wx) => {
        const w = new THREE.Mesh(tkWheelGeo, tankTreadMat);
        w.position.set(wx, 0.9, wz);
        mt.add(w);
      });
    });
    group.add(mt);
    colliders.push({ minX: tx - 8.2, maxX: tx + 8.2, minZ: tz - 2.2, maxZ: tz + 2.2, height: 5.5 });
    parkedVehicles.push({
      id: `mega_truck_${Math.round(tx)}_${Math.round(tz)}`,
      name: isTanker ? 'Heavy Fuel Tanker' : 'Giant Container Truck',
      kind: 'mega_truck',
      x: tx,
      z: tz,
      yaw: rotY,
      radius: 4.5,
      colorHex,
    });
  };
  makeMegaTruck(202, 102, Math.PI / 2, false, 0xdc2626);
  makeMegaTruck(226, 102, Math.PI / 2, true, 0x2563eb);
  makeMegaTruck(250, 102, Math.PI / 2, false, 0xf97316);

  // (E) Expanded Indian Shopping Market Street Row (Clothes, Electronics, Furniture, Hotel & Food Stalls)
  const mktRow2 = new THREE.Group();
  mktRow2.position.set(108, 0, -74);
  const mktFloor2 = new THREE.Mesh(new THREE.BoxGeometry(40, 0.2, 18), concreteMat);
  mktFloor2.position.y = 0.1;
  mktRow2.add(mktFloor2);
  [0x0ea5e9, 0xa855f7, 0x10b981, 0xfacc15, 0xf43f5e, 0xf97316].forEach((col, i) => {
    const sx = -15 + i * 6.0;
    const stall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 5.2, 7.5), new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 }));
    stall.position.set(sx, 2.7, -3.5);
    const roof2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 9.2), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
    roof2.position.set(sx, 5.45, -2.5);
    mktRow2.add(stall, roof2);
    colliders.push({ minX: 108 + sx - 2.4, maxX: 108 + sx + 2.4, minZ: -74 - 7.3, maxZ: -74 + 0.3, height: 5.5 });
  });
  group.add(mktRow2);

  // (F) Walking Sidewalk Pedestrians & Airport/Market Shoppers!
  const sidewalkWalkers: Array<{
    mesh: THREE.Group;
    ax: number;
    az: number;
    bx: number;
    bz: number;
    speed: number;
    phase: number;
  }> = [];
  const walkerColors = [0x38bdf8, 0xf472b6, 0xfacc15, 0x4ade80, 0xfb923c, 0xc084fc, 0xe2e8f0, 0xef4444];
  const walkerRoutes: Array<[number, number, number, number, number]> = [
    [-22, -19, -22, 19, 0.22],
    [22, -19, 22, 19, 0.24],
    [-19, 22, 19, 22, 0.2],
    [-19, -22, 19, -22, 0.21],
    [92, -32, 124, -32, 0.18],
    [92, -60, 124, -60, 0.19],
    [82, -238, 178, -238, 0.15], // Airport passengers!
    [90, -242, 170, -242, 0.14],
    [-284, 92, -248, 92, 0.17], // Hospital visitors!
  ];
  walkerRoutes.forEach(([ax, az, bx, bz, spd], idx) => {
    const w = makePersonMesh(walkerColors[idx % walkerColors.length], 0x1e293b);
    w.position.set(ax, 0.1, az);
    group.add(w);
    sidewalkWalkers.push({ mesh: w, ax, az, bx, bz, speed: spd, phase: idx * 0.7 });
  });

  let lastAmbFlashKey = -1;
  let lastTwinkle = false;
  let lastBeaconFlash = false;
  let lastSirenFlash = false;

  const update = (dt: number, elapsed: number) => {
    mhRotorPivot.rotation.y = elapsed * 14.0;
    // Animate sidewalk pedestrians, market shoppers & airport passengers smoothly
    for (const wk of sidewalkWalkers) {
      const t = 0.5 + 0.5 * Math.sin(elapsed * wk.speed * 3.0 + wk.phase);
      const nx = THREE.MathUtils.lerp(wk.ax, wk.bx, t);
      const nz = THREE.MathUtils.lerp(wk.az, wk.bz, t);
      const dx = wk.bx - wk.ax;
      const dz = wk.bz - wk.az;
      const dir = Math.cos(elapsed * wk.speed * 3.0 + wk.phase) >= 0 ? 1 : -1;
      wk.mesh.position.set(nx, 0.1 + Math.abs(Math.sin(elapsed * 7 + wk.phase)) * 0.06, nz);
      wk.mesh.rotation.y = Math.atan2(dx * dir, dz * dir);
    }
    // Live Auto-Dispatch Emergency Ambulance AI!
    const leadAmb = ambFleet[0];
    if (leadAmb) {
      const flashAmb = Math.sin(elapsed * 12) > 0;
      const activeRescue = rescueAmbState !== 'idle';
      const ambKey = (activeRescue ? 2 : 0) + (flashAmb ? 1 : 0);
      if (ambKey !== lastAmbFlashKey) {
        lastAmbFlashKey = ambKey;
        leadAmb.sirenR.color.setHex(activeRescue && flashAmb ? 0xff1111 : 0x660a0a);
        leadAmb.sirenB.color.setHex(activeRescue && !flashAmb ? 0x00d9ff : 0x0f2a4a);
      }
      if (rescueAmbState === 'to_player' || rescueAmbState === 'returning') {
        const tx = rescueAmbState === 'to_player' ? rescueTargetX + 3.2 : leadAmb.homeX;
        const tz = rescueAmbState === 'to_player' ? rescueTargetZ + 3.2 : leadAmb.homeZ;
        const dx = tx - leadAmb.group.position.x;
        const dz = tz - leadAmb.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 1.8) {
          const spd = 22.0;
          leadAmb.group.position.x += (dx / dist) * Math.min(dist, spd * dt);
          leadAmb.group.position.z += (dz / dist) * Math.min(dist, spd * dt);
          leadAmb.group.rotation.y = Math.atan2(dx, dz);
        } else if (rescueAmbState === 'to_player') {
          rescueAmbState = 'wait';
          rescueWaitTimer = 4.5;
        } else {
          rescueAmbState = 'idle';
        }
      } else if (rescueAmbState === 'wait') {
        rescueWaitTimer -= dt;
        if (rescueWaitTimer <= 0) rescueAmbState = 'returning';
      }
    }
    // Animate live Passenger Airliner: Takeoff -> Sky Bank -> Landing Rollout loop!
    const jt = (elapsed * 0.055) % 1;
    if (jt < 0.3) {
      // Runway takeoff rollout & climb east
      const f = jt / 0.3;
      liveJet.position.set(-10 + f * 290, 3.2 + Math.max(0, f - 0.35) * 85, -295);
      liveJet.rotation.set(f > 0.35 ? -0.18 : 0, Math.PI / 2, 0);
    } else if (jt < 0.72) {
      // Smooth wide banking aerial loop over Nikunj City!
      const f = (jt - 0.3) / 0.42;
      const ang = -Math.PI * 0.5 + f * Math.PI * 1.15;
      liveJet.position.set(130 + Math.cos(ang) * 210, 56 + Math.sin(f * Math.PI) * 18, -120 + Math.sin(ang) * 185);
      liveJet.rotation.set(0, -ang, 0.22);
    } else {
      // Smooth glide descent & landing rollout back onto runway
      const f = (jt - 0.72) / 0.28;
      liveJet.position.set(-10 + f * 180, THREE.MathUtils.lerp(56, 3.2, Math.min(1, f * 1.18)), -295);
      liveJet.rotation.set(f < 0.8 ? 0.14 : 0, Math.PI / 2, 0);
    }
    // Gentle twinkling Christmas lights (mutate only on state flip)
    const twinkle = Math.sin(elapsed * 5.0) > 0;
    if (twinkle !== lastTwinkle) {
      lastTwinkle = twinkle;
      xmasBulbRedMat.color.setHex(twinkle ? 0xff4444 : 0x991b1b);
      xmasBulbCyanMat.color.setHex(twinkle ? 0x22d3ee : 0x7dd3fc);
    }
    for (const g of animatedGuards) {
      g.mesh.position.z = g.baseZ + Math.sin(elapsed * 0.9 + g.phase) * g.range;
      g.mesh.rotation.y = Math.cos(elapsed * 0.9 + g.phase) >= 0 ? 0 : Math.PI;
    }
    for (const p of patrolUnits) {
      const ang = elapsed * p.speed + p.phase;
      p.mesh.position.set(
        p.cx + Math.cos(ang) * p.radius,
        0.1,
        p.cz + Math.sin(ang) * p.radius
      );
      p.mesh.rotation.y = -ang;
    }
    // Rotate Mission Contact overhead beacons gently
    for (const d of contactBeacons) {
      d.rotation.y = elapsed * 2.1;
      d.position.y = 3.1 + Math.sin(elapsed * 3.0) * 0.22;
    }
    // Patrol active Rival Syndicate Enforcers
    for (const r of rivalMap.values()) {
      if (r.down) continue;
      r.mesh.position.x = r.baseX + Math.sin(elapsed * 1.1 + r.phase) * 4.5;
      r.mesh.position.z = r.baseZ + Math.cos(elapsed * 0.8 + r.phase) * 3.2;
      r.mesh.rotation.y = Math.cos(elapsed * 1.1 + r.phase) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    for (const mk of rivalTargetMarkers) {
      mk.position.y = 3.15 + Math.sin(elapsed * 4.2) * 0.22;
    }
    // Smoothly swing Bank Vault Door open/closed
    currentVaultOpen = THREE.MathUtils.damp(currentVaultOpen, targetVaultOpen, 4.5, dt);
    vaultDoorPivot.rotation.y = currentVaultOpen * (Math.PI * 0.68);

    // Rotate ATC Tower radar smoothly + blink red aviation beacon
    atcRadarPivot.rotation.y = elapsed * 1.4;
    const beaconFlash = Math.sin(elapsed * 4.2) > 0;
    if (beaconFlash !== lastBeaconFlash) {
      lastBeaconFlash = beaconFlash;
      atcBeaconMat.color.setHex(beaconFlash ? 0xff2222 : 0x550b0b);
    }

    // Flash blinking Police Red/Blue siren beacons across all 52 city branches!
    const flash = Math.sin(elapsed * 7.5) > 0;
    if (flash !== lastSirenFlash) {
      lastSirenFlash = flash;
      sirenRedMat.color.setHex(flash ? 0xff2222 : 0x450a0a);
      sirenBlueMat.color.setHex(flash ? 0x172554 : 0x38bdf8);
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

  return { group, colliders, parkedVehicles, parkedAirliners, update, setVaultOpen, setRivalDown, getRivalWorldPos, setHideoutVisible, dispatchAmbulance, dispose };
}
