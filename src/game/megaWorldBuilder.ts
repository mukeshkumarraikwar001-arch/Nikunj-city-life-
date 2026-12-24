import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';
import {
  AIRLINER_ROUTES,
  HIGHWAY_1000KM,
  SHOWROOM_DEFS,
  STADIUM_DEFS,
  buildShowroomVehicles,
  getHighwayPointAtKm,
  sampleHighwayBridgeHeight,
  type AirlinerRouteDef,
  type ShowroomVehicleSlot,
  type StadiumDef,
} from './megaWorldLogic';
import { advanceRoutePoint, type Vec2 } from './transportSystemLogic';

export interface BicycleRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  frameMat: THREE.MeshStandardMaterial;
  frontFork: THREE.Group;
  wheelSpinners: THREE.Object3D[];
  crankPivot: THREE.Group;
  riderGroup: THREE.Group;
  dispose: () => void;
}

export interface ManagedShowroomVehicle {
  slot: ShowroomVehicleSlot;
  root: THREE.Group;
}

export interface ManagedAirliner {
  route: AirlinerRouteDef;
  root: THREE.Group;
  segmentIndex: number;
  t: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  fanSpinners: THREE.Object3D[];
  strobeMats: THREE.MeshBasicMaterial[];
}

interface TrafficActor {
  root: THREE.Group;
  waypoints: Vec2[];
  segmentIndex: number;
  t: number;
  speed: number;
  yaw: number;
  onHighway: boolean;
  wheelSpinners: THREE.Object3D[];
}

export interface BuiltMegaWorld {
  group: THREE.Group;
  colliders: ColliderBox[];
  showroomVehicles: ManagedShowroomVehicle[];
  airliners: ManagedAirliner[];
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function makeBoardTex(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  w = 640,
  h = 160
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.round(h * 0.34)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, w / 2, h * 0.38);
  ctx.fillStyle = accentHex;
  ctx.font = `700 ${Math.round(h * 0.18)}px sans-serif`;
  ctx.fillText(subtitle, w / 2, h * 0.74);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeFootballFieldTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  // Alternating lush mowed grass stripes
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f8c3a' : '#267830';
    ctx.fillRect((i * c.width) / 12, 0, c.width / 12 + 1, c.height);
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, c.width - 40, c.height - 40);
  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(c.width / 2, 20);
  ctx.lineTo(c.width / 2, c.height - 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(c.width / 2, c.height / 2, 46, 0, Math.PI * 2);
  ctx.stroke();
  // Penalty boxes
  ctx.strokeRect(20, c.height / 2 - 78, 72, 156);
  ctx.strokeRect(c.width - 92, c.height / 2 - 78, 72, 156);
  ctx.strokeRect(20, c.height / 2 - 36, 26, 72);
  ctx.strokeRect(c.width - 46, c.height / 2 - 36, 26, 72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCricketFieldTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#256c2c';
  ctx.fillRect(0, 0, 512, 512);
  // Radial mowing rings
  for (let r = 240; r > 20; r -= 26) {
    ctx.fillStyle = (r / 26) % 2 === 0 ? '#2f8a39' : '#26752f';
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // White boundary rope
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();
  // 30-yard dashed circle
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Central clay cricket pitch strip
  ctx.fillStyle = '#d4b483';
  ctx.fillRect(244, 206, 24, 100);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(238, 218);
  ctx.lineTo(274, 218);
  ctx.moveTo(238, 294);
  ctx.lineTo(274, 294);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRunningTrackTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 384);
  // Red synthetic track oval
  ctx.fillStyle = '#b9382c';
  ctx.beginPath();
  ctx.ellipse(256, 192, 232, 162, 0, 0, Math.PI * 2);
  ctx.fill();
  // 8 crisp white lane dividers
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.ellipse(256, 192, 232 - i * 8, 162 - i * 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Inner lush green athletics field
  ctx.fillStyle = '#2d8237';
  ctx.beginPath();
  ctx.ellipse(256, 192, 168, 98, 0, 0, Math.PI * 2);
  ctx.fill();
  // Finish line stripe
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(256, 30);
  ctx.lineTo(256, 94);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTennisCourtTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  // Grand Slam blue outer apron
  ctx.fillStyle = '#1e5aa8';
  ctx.fillRect(0, 0, 512, 384);
  // Playing court green-blue inner surface
  ctx.fillStyle = '#2171b5';
  ctx.fillRect(76, 52, 360, 280);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(76, 52, 360, 280);
  // Singles sidelines
  ctx.strokeRect(76, 86, 360, 212);
  // Service boxes
  ctx.beginPath();
  ctx.moveTo(256, 52);
  ctx.lineTo(256, 332);
  ctx.moveTo(166, 86);
  ctx.lineTo(166, 298);
  ctx.moveTo(346, 86);
  ctx.lineTo(346, 298);
  ctx.moveTo(166, 192);
  ctx.lineTo(346, 192);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBicycleRig(frameColor: number, contactShadowTex?: THREE.Texture): BicycleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.3, metalness: 0.5 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.72, metalness: 0.35 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcfd8e3, roughness: 0.25, metalness: 0.85 });

  const wheelGeo = new THREE.TorusGeometry(0.36, 0.045, 8, 22);
  wheelGeo.rotateY(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.015, 0.68, 0.015);
  const wheelSpinners: THREE.Object3D[] = [];

  const makeWheel = (wx: number, wy: number, wz: number) => {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    g.add(new THREE.Mesh(wheelGeo, darkMat));
    for (let s = 0; s < 4; s++) {
      const sp = new THREE.Mesh(spokeGeo, chromeMat);
      sp.rotation.x = (s * Math.PI) / 4;
      g.add(sp);
    }
    wheelSpinners.push(g);
    return g;
  };

  // Rear wheel
  bodyGroup.add(makeWheel(0, 0.4, -0.62));

  // Front steering fork + wheel + handlebar
  const frontFork = new THREE.Group();
  frontFork.position.set(0, 0.78, 0.48);
  frontFork.add(makeWheel(0, -0.38, 0.14));
  const forkTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 8), frameMat);
  forkTube.position.set(0, -0.1, 0.07);
  forkTube.rotation.x = -0.25;
  frontFork.add(forkTube);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), darkMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.24, -0.02);
  frontFork.add(bar);
  bodyGroup.add(frontFork);

  // Classic diamond bicycle tubes
  const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 8), frameMat);
  topTube.rotation.x = Math.PI / 2;
  topTube.position.set(0, 0.86, 0.08);
  bodyGroup.add(topTube);

  const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.86, 8), frameMat);
  downTube.rotation.x = Math.PI / 2 + 0.52;
  downTube.position.set(0, 0.64, 0.14);
  bodyGroup.add(downTube);

  const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.62, 8), frameMat);
  seatTube.position.set(0, 0.72, -0.22);
  seatTube.rotation.x = -0.2;
  bodyGroup.add(seatTube);

  // Seat
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.3), darkMat);
  saddle.position.set(0, 1.05, -0.28);
  bodyGroup.add(saddle);

  // Pedals crank pivot
  const crankPivot = new THREE.Group();
  crankPivot.position.set(0, 0.42, -0.14);
  const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.04), chromeMat);
  crankPivot.add(crankArm);
  bodyGroup.add(crankPivot);

  // Optional rider figure
  const riderGroup = new THREE.Group();
  riderGroup.visible = false;
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.72 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.22), shirtMat);
  torso.position.set(0, 1.38, -0.1);
  torso.rotation.x = 0.28;
  riderGroup.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: 0xdba984, roughness: 0.7 }));
  head.position.set(0, 1.76, 0.02);
  riderGroup.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), frameMat);
  helmet.position.set(0, 1.79, 0.02);
  riderGroup.add(helmet);
  bodyGroup.add(riderGroup);

  // Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 2.2),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex ?? null,
      color: 0x000000,
      transparent: true,
      opacity: contactShadowTex ? 0.5 : 0.24,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  const dispose = () => {
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  };

  return { root, bodyGroup, frameMat, frontFork, wheelSpinners, crankPivot, riderGroup, dispose };
}

function createQuickCarMesh(colorHex: number): { root: THREE.Group; wheels: THREE.Object3D[] } {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: colorHex, roughness: 0.22, metalness: 0.45, clearcoat: 0.9 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.8 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x1e3a5f, roughness: 0.1, metalness: 0.5, clearcoat: 1.0 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.62, 4.35), bodyMat);
  chassis.position.y = 0.62;
  root.add(chassis);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.56, 2.15), glassMat);
  cabin.position.set(0, 1.18, -0.15);
  root.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 1.75), bodyMat);
  roof.position.set(0, 1.48, -0.18);
  root.add(roof);
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff7cc });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
  [-0.65, 0.65].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), hlMat);
    hl.position.set(hx, 0.64, 2.18);
    root.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), tlMat);
    tl.position.set(hx, 0.64, -2.18);
    root.add(tl);
  });

  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheels: THREE.Object3D[] = [];
  [
    [-0.98, 1.32],
    [0.98, 1.32],
    [-0.98, -1.32],
    [0.98, -1.32],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wheelGeo, darkMat);
    w.position.set(wx, 0.36, wz);
    root.add(w);
    wheels.push(w);
  });
  return { root, wheels };
}

function createQuickBikeMesh(colorHex: number): { root: THREE.Group; wheels: THREE.Object3D[] } {
  const root = new THREE.Group();
  const paintMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.25, metalness: 0.5 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1f26, roughness: 0.78 });
  const wheelGeo = new THREE.TorusGeometry(0.34, 0.08, 8, 18);
  wheelGeo.rotateY(Math.PI / 2);
  const rw = new THREE.Mesh(wheelGeo, darkMat);
  rw.position.set(0, 0.4, -0.78);
  root.add(rw);
  const fw = new THREE.Mesh(wheelGeo, darkMat);
  fw.position.set(0, 0.4, 0.78);
  root.add(fw);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 1.25), paintMat);
  tank.position.set(0, 0.85, 0.08);
  root.add(tank);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), darkMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.12, 0.58);
  root.add(bar);
  return { root, wheels: [rw, fw] };
}

/**
 * Giant Commercial Passenger Airliner with translucent cabin shell, interior aisle,
 * warm ceiling lights, rows of seats, pilots, and 28 visible seated passengers inside!
 */
function createGiantPassengerAirliner(route: AirlinerRouteDef): {
  root: THREE.Group;
  fanSpinners: THREE.Object3D[];
  strobeMats: THREE.MeshBasicMaterial[];
} {
  const root = new THREE.Group();
  const fuseMat = new THREE.MeshStandardMaterial({ color: route.fuselageColor, roughness: 0.28, metalness: 0.32 });
  const accentMat = new THREE.MeshStandardMaterial({ color: route.accentColor, roughness: 0.34, metalness: 0.28 });
  const wingMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.36, metalness: 0.4 });
  const glassCabinMat = new THREE.MeshPhysicalMaterial({
    color: 0xaad6f5,
    roughness: 0.08,
    metalness: 0.12,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const cabinFloorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.8 });
  const lightStripMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });

  // Lower opaque hull belly + nose + tailcone
  const belly = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.65, 28), fuseMat);
  belly.position.set(0, -0.82, 0);
  root.add(belly);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.35, 6.2, 16), fuseMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.05, 17.0);
  root.add(nose);
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(2.35, 7.6, 16), fuseMat);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.set(0, 0.45, -17.6);
  root.add(tailCone);

  // Upper solid roof crown strip leaving wide panoramic translucent passenger side windows
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.45, 27.6), fuseMat);
  roofCap.position.set(0, 2.05, 0);
  root.add(roofCap);
  const cabinGlow = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 26), lightStripMat);
  cabinGlow.position.set(0, 1.78, 0);
  root.add(cabinGlow);

  // Transparent panoramic side cabin windows so passengers & seats are CLEARLY visible from inside & outside!
  [-2.18, 2.18].forEach((wx) => {
    const winWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 26.8), glassCabinMat);
    winWall.position.set(wx, 0.9, 0);
    root.add(winWall);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.38, 27.6), accentMat);
    stripe.position.set(wx, -0.25, 0);
    root.add(stripe);
  });

  // Interior Cabin Floor & Center Aisle
  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.16, 27.2), cabinFloorMat);
  floor.position.set(0, 0.04, 0);
  root.add(floor);

  // 7 Rows x 4 Seats = 28 Seated 3D Passengers inside the big plane!
  const shirtColors = [0xd93829, 0x2563eb, 0x16a34a, 0xeab308, 0x9333ea, 0xf97316, 0xec4899, 0x06b6d4];
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdba984, roughness: 0.72 });
  const passengerSeats = [
    -1.45, -0.78, 0.78, 1.45,
  ];
  let pIdx = 0;
  for (let row = 0; row < 7; row++) {
    const rz = 10.5 - row * 3.4;
    passengerSeats.forEach((sx) => {
      // Seat back
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.95, 0.18), seatMat);
      seat.position.set(sx, 0.56, rz - 0.3);
      root.add(seat);
      // Seated Passenger torso & head
      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.52, 0.28),
        new THREE.MeshStandardMaterial({ color: shirtColors[pIdx % shirtColors.length], roughness: 0.75 })
      );
      torso.position.set(sx, 0.62, rz);
      root.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), skinMat);
      head.position.set(sx, 1.06, rz);
      root.add(head);
      pIdx++;
    });
  }

  // Swept Main Wings (34m wingspan — mounted cleanly outside lower fuselage!)
  const wingGeo = new THREE.BoxGeometry(16, 0.42, 6.2);
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.position.set(-10.8, -0.78, 1.5);
  leftWing.rotation.y = 0.22;
  root.add(leftWing);
  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.set(10.8, -0.78, 1.5);
  rightWing.rotation.y = -0.22;
  root.add(rightWing);

  // Horizontal Stabilizer & Tall Painted Vertical Tail Fin
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.32, 3.0), wingMat);
  hTail.position.set(0, 0.85, -16.5);
  root.add(hTail);
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.8, 5.2), accentMat);
  vTail.position.set(0, 4.1, -16.2);
  root.add(vTail);

  // Twin Under-Wing Jet Engines with spinning fans
  const fanSpinners: THREE.Object3D[] = [];
  const engineMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.7 });
  [-7.2, 7.2].forEach((ex) => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 4.2, 12), engineMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(ex, -1.3, 3.2);
    root.add(pod);
    const fan = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 0.12), wingMat);
    fan.position.set(ex, -1.3, 5.32);
    root.add(fan);
    fanSpinners.push(fan);
  });

  // Airline Banner mounted cleanly outside the lower fuselage (clear cabin window panorama)
  const logoTex = makeBoardTex(route.airline, 'FLIGHT PASSENGERS', '#0f172a', '#f0b43c', 512, 128);
  const logoBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 0.9),
    new THREE.MeshBasicMaterial({ map: logoTex })
  );
  logoBoard.position.set(2.42, -0.35, 6.0);
  logoBoard.rotation.y = Math.PI / 2;
  root.add(logoBoard);

  // Red & Green Wingtip Strobes
  const leftStrobe = new THREE.MeshBasicMaterial({ color: 0xff2b20 });
  const rightStrobe = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const lsMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), leftStrobe);
  lsMesh.position.set(-17.2, -0.25, -0.2);
  root.add(lsMesh);
  const rsMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), rightStrobe);
  rsMesh.position.set(17.2, -0.25, -0.2);
  root.add(rsMesh);

  return { root, fanSpinners, strobeMats: [leftStrobe, rightStrobe] };
}

function buildStadium(def: StadiumDef, colliders: ColliderBox[]): THREE.Group {
  const g = new THREE.Group();
  g.name = def.id;
  g.position.set(def.centerX, 0, def.centerZ);

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xc2c8d0, roughness: 0.85 });
  const seatMat = new THREE.MeshStandardMaterial({ color: def.accentColor, roughness: 0.65 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.35 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.7 });
  const floodMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });

  // Sports Playing Surface with crisp procedural lines
  const fieldTex =
    def.kind === 'football'
      ? makeFootballFieldTex()
      : def.kind === 'cricket'
      ? makeCricketFieldTex()
      : def.kind === 'running'
      ? makeRunningTrackTex()
      : makeTennisCourtTex();

  const field = new THREE.Mesh(
    new THREE.PlaneGeometry(def.width - 14, def.depth - 14),
    new THREE.MeshStandardMaterial({ map: fieldTex, roughness: 0.9 })
  );
  field.rotation.x = -Math.PI / 2;
  field.position.y = 0.08;
  field.receiveShadow = true;
  g.add(field);

  // Sport-specific props inside the arena
  if (def.kind === 'football') {
    const netMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, wireframe: true });
    [-def.width / 2 + 12, def.width / 2 - 12].forEach((gx) => {
      const goal = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 9.2), netMat);
      goal.position.set(gx, 1.5, 0);
      g.add(goal);
    });
  } else if (def.kind === 'cricket') {
    const stumpMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    [-8, 8].forEach((sz) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.14), stumpMat);
      s.position.set(0, 0.6, sz);
      g.add(s);
    });
  } else if (def.kind === 'tennis') {
    const net = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.15, def.depth - 30),
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true })
    );
    net.position.set(0, 0.65, 0);
    g.add(net);
  }

  // Hollow Perimeter Tiered Stands leaving a wide comfortable North WALK-IN GATE!
  const hw = def.width / 2;
  const hd = def.depth / 2;
  const wallT = 6.5;
  const tierH = def.kind === 'cricket' ? 14 : 11;
  const gateW = def.gateWidth;
  const sideSegW = (def.width - gateW) / 2;

  const addStand = (cx: number, cz: number, w: number, d: number, h: number) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), concreteMat);
    base.position.set(cx, h / 2, cz);
    g.add(base);
    const seating = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, h * 0.28, d * 0.96), seatMat);
    seating.position.set(cx, h + 0.1, cz);
    g.add(seating);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.5, d * 0.72), roofMat);
    canopy.position.set(cx, h + 4.8, cz);
    g.add(canopy);
    colliders.push({
      minX: def.centerX + cx - w / 2,
      maxX: def.centerX + cx + w / 2,
      minZ: def.centerZ + cz - d / 2,
      maxZ: def.centerZ + cz + d / 2,
      height: h + 5,
    });
  };

  // South, West, East solid stands
  addStand(0, hd - wallT / 2, def.width, wallT, tierH);
  addStand(-hw + wallT / 2, 0, wallT, def.depth - wallT * 2, tierH);
  addStand(hw - wallT / 2, 0, wallT, def.depth - wallT * 2, tierH);
  // North stand split into left + right leaving wide open entrance GATE in the middle!
  addStand(-hw + sideSegW / 2, -hd + wallT / 2, sideSegW, wallT, tierH);
  addStand(hw - sideSegW / 2, -hd + wallT / 2, sideSegW, wallT, tierH);

  // Welcome Archway Signboard high above the open walk-in gate
  const signTex = makeBoardTex(def.name.toUpperCase(), def.subtitle, '#0f1720', def.signHex, 768, 152);
  const arch = new THREE.Mesh(
    new THREE.BoxGeometry(gateW + 10, 4.2, 1.4),
    new THREE.MeshStandardMaterial({ map: signTex })
  );
  arch.position.set(0, 9.2, -hd + 1.2);
  g.add(arch);

  // 4 Iconic Towering Stadium Floodlight Masts at corners
  [
    [-hw + 2, -hd + 2],
    [hw - 2, -hd + 2],
    [-hw + 2, hd - 2],
    [hw - 2, hd - 2],
  ].forEach(([fx, fz]) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.75, 29, 8), poleMat);
    mast.position.set(fx, 14.5, fz);
    g.add(mast);
    const bank = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.2, 1.2), floodMat);
    bank.position.set(fx, 29.2, fz);
    bank.lookAt(def.centerX, 0, def.centerZ);
    g.add(bank);
  });

  return g;
}

export function buildMegaWorldExpansion(contactShadowTex?: THREE.Texture): BuiltMegaWorld {
  const group = new THREE.Group();
  group.name = 'MegaWorldExpansion';
  const colliders: ColliderBox[] = [];
  const showroomVehicles: ManagedShowroomVehicle[] = [];
  const airliners: ManagedAirliner[] = [];
  const traffic: TrafficActor[] = [];

  // =========================================================================
  // 1. GRAND 1000 KM EXPRESS HIGHWAY LOOP + NORTH/SOUTH RIVER BRIDGES + KM GANTRIES
  // =========================================================================
  const hwGroup = new THREE.Group();
  hwGroup.name = 'Highway1000km';
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x252b33, roughness: 0.9, metalness: 0.04 });
  const yellowMat = new THREE.MeshBasicMaterial({ color: 0xf2b705 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5, metalness: 0.5 });
  const gantryMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.6 });

  const { minX, maxX, minZ, maxZ, width: hwW } = HIGHWAY_1000KM;
  const spanX = maxX - minX + hwW;
  const spanZ = maxZ - minZ + hwW;
  const midX = (minX + maxX) / 2;
  const midZ = (minZ + maxZ) / 2;

  const addHwSlab = (cx: number, cz: number, w: number, d: number, isEW: boolean) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), asphaltMat);
    slab.position.set(cx, 0.01, cz);
    slab.receiveShadow = true;
    hwGroup.add(slab);
    const med = new THREE.Mesh(
      new THREE.BoxGeometry(isEW ? w : 0.6, 0.08, isEW ? 0.6 : d),
      yellowMat
    );
    med.position.set(cx, 0.1, cz);
    hwGroup.add(med);
  };
  addHwSlab(midX, minZ, spanX, hwW, true);
  addHwSlab(midX, maxZ, spanX, hwW, true);
  addHwSlab(minX, midZ, hwW, spanZ, false);
  addHwSlab(maxX, midZ, hwW, spanZ, false);

  // Smooth Raised River Bridges on North (z=-640) & South (z=680) crossings of the 1000km Highway
  [HIGHWAY_1000KM.northBridgeZ, HIGHWAY_1000KM.southBridgeZ].forEach((bz) => {
    const segs = 14;
    const totalLen = HIGHWAY_1000KM.bridgeEndX - HIGHWAY_1000KM.bridgeStartX;
    const sLen = totalLen / segs;
    for (let i = 0; i < segs; i++) {
      const x0 = HIGHWAY_1000KM.bridgeStartX + i * sLen;
      const x1 = x0 + sLen;
      const xm = (x0 + x1) * 0.5;
      const y0 = sampleHighwayBridgeHeight(x0, bz) ?? 0;
      const y1 = sampleHighwayBridgeHeight(x1, bz) ?? 0;
      const ym = (y0 + y1) * 0.5;
      const slope = Math.atan2(y1 - y0, sLen);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(sLen, y1 - y0) + 0.18, 0.6, hwW), asphaltMat);
      slab.position.set(xm, ym - 0.3, bz);
      slab.rotation.z = slope;
      hwGroup.add(slab);
      [-hwW / 2 + 0.35, hwW / 2 - 0.35].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(sLen + 0.15, 1.0, 0.45), railMat);
        rail.position.set(xm, ym + 0.5, bz + rz);
        rail.rotation.z = slope;
        hwGroup.add(rail);
      });
    }
  });

  // 20 Overhead Green Express Highway Milestone Gantries (0 KM, 50 KM, ..., 950 KM!)
  for (let km = 0; km < 1000; km += 50) {
    const pt = getHighwayPointAtKm(km);
    const tex = makeBoardTex(
      `1000 KM HIGHWAY · KM ${km}`,
      'EXPRESSWAY · 4-LANE RING',
      '#065f46',
      '#fde047',
      512,
      120
    );
    const gObj = new THREE.Group();
    const yBase = sampleHighwayBridgeHeight(pt.x, pt.z) ?? 0;
    gObj.position.set(pt.x, yBase, pt.z);
    gObj.rotation.y = pt.yaw;
    const sign = new THREE.Mesh(new THREE.BoxGeometry(18, 3.2, 0.6), new THREE.MeshStandardMaterial({ map: tex }));
    sign.position.set(0, 9.6, 0);
    gObj.add(sign);
    [-13.5, 13.5].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 9.8, 6), gantryMat);
      leg.position.set(lx, 4.9, 0);
      gObj.add(leg);
    });
    hwGroup.add(gObj);
  }
  group.add(hwGroup);

  // =========================================================================
  // 2. FOUR GRAND STADIUMS (Football, Cricket, Running, Tennis)
  // =========================================================================
  STADIUM_DEFS.forEach((st) => {
    group.add(buildStadium(st, colliders));
  });

  // Extra connecting avenues into the Sports Complex & Showrooms
  const addLinkRoad = (cx: number, cz: number, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), asphaltMat);
    m.position.set(cx, 0.0, cz);
    m.receiveShadow = true;
    group.add(m);
  };
  addLinkRoad(790, 425, 680, 18); // East-West avenue between Stadium rows
  addLinkRoad(790, 610, 680, 18); // South link toward 1000km highway
  addLinkRoad(258, 22, 130, 16); // Showroom service road off Main Blvd

  // =========================================================================
  // 3. THREE GRAND WALK-IN SHOWROOMS + PARKED CARS, BIKES & BICYCLES
  // =========================================================================
  const wallGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xaad6f5,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  SHOWROOM_DEFS.forEach((sr) => {
    const sg = new THREE.Group();
    sg.name = sr.id;
    sg.position.set(sr.centerX, 0, sr.centerZ);

    const floorMat = new THREE.MeshStandardMaterial({ color: sr.floorColor, roughness: 0.24, metalness: 0.15 });
    const roofMat = new THREE.MeshStandardMaterial({ color: sr.roofColor, roughness: 0.55, metalness: 0.28 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(sr.width, 0.16, sr.depth), floorMat);
    floor.position.y = 0.06;
    floor.receiveShadow = true;
    sg.add(floor);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(sr.width + 1.4, 0.65, sr.depth + 1.4), roofMat);
    roof.position.y = sr.height;
    sg.add(roof);

    // Back solid wall + Glass Side walls + Wide OPEN front drive-in/walk-in gate!
    const backSign = sr.facingDir === -1 ? 1 : -1;
    const frontSign = -backSign;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(sr.width, sr.height, 0.5), wallMat);
    backWall.position.set(0, sr.height / 2, backSign * (sr.depth / 2 - 0.25));
    sg.add(backWall);

    [-sr.width / 2 + 0.25, sr.width / 2 - 0.25].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.32, sr.height, sr.depth), wallGlassMat);
      side.position.set(sx, sr.height / 2, 0);
      sg.add(side);
    });

    const sideFrontW = (sr.width - sr.gateWidth) / 2;
    [-sr.width / 2 + sideFrontW / 2, sr.width / 2 - sideFrontW / 2].forEach((fx) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(sideFrontW, sr.height, 0.32), wallGlassMat);
      panel.position.set(fx, sr.height / 2, frontSign * (sr.depth / 2 - 0.2));
      sg.add(panel);
    });

    // Showroom Banner Signboard over wide open front gate
    const sTex = makeBoardTex(sr.name.toUpperCase(), sr.subtitle, '#0f172a', sr.accentHex, 768, 152);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(sr.width - 4, 34), 3.4, 0.6),
      new THREE.MeshStandardMaterial({ map: sTex })
    );
    board.position.set(0, sr.height + 1.85, frontSign * (sr.depth / 2 + 0.3));
    sg.add(board);

    // Colliders: back, left, right, front-left, front-right leaving huge OPEN gate!
    const t = 0.55;
    const hw = sr.width / 2;
    const hd = sr.depth / 2;
    const bz = sr.centerZ + backSign * (hd - t / 2);
    const fz = sr.centerZ + frontSign * (hd - t / 2);
    colliders.push({ minX: sr.centerX - hw, maxX: sr.centerX + hw, minZ: bz - t / 2, maxZ: bz + t / 2, height: sr.height });
    colliders.push({ minX: sr.centerX - hw, maxX: sr.centerX - hw + t, minZ: sr.centerZ - hd, maxZ: sr.centerZ + hd, height: sr.height });
    colliders.push({ minX: sr.centerX + hw - t, maxX: sr.centerX + hw, minZ: sr.centerZ - hd, maxZ: sr.centerZ + hd, height: sr.height });
    colliders.push({ minX: sr.centerX - hw, maxX: sr.centerX - sr.gateWidth / 2, minZ: fz - t / 2, maxZ: fz + t / 2, height: sr.height });
    colliders.push({ minX: sr.centerX + sr.gateWidth / 2, maxX: sr.centerX + hw, minZ: fz - t / 2, maxZ: fz + t / 2, height: sr.height });

    group.add(sg);
  });

  // Populate parked display Cars, Bikes & Bicycles inside all 3 Showrooms
  const slots = buildShowroomVehicles();
  slots.forEach((slot) => {
    let meshRoot: THREE.Group;
    if (slot.category === 'car') {
      meshRoot = createQuickCarMesh(slot.colorHex).root;
    } else if (slot.category === 'bike') {
      meshRoot = createQuickBikeMesh(slot.colorHex).root;
    } else {
      meshRoot = createBicycleRig(slot.colorHex, contactShadowTex).root;
    }
    meshRoot.position.set(slot.x, 0.14, slot.z);
    meshRoot.rotation.y = slot.yaw;
    group.add(meshRoot);
    showroomVehicles.push({ slot, root: meshRoot });
  });

  // =========================================================================
  // 4. GIANT COMMERCIAL PASSENGER AIRLINERS (flying high with people inside!)
  // =========================================================================
  AIRLINER_ROUTES.forEach((route, idx) => {
    const built = createGiantPassengerAirliner(route);
    const start = advanceRoutePoint(route.waypoints, idx % route.waypoints.length, 0.15, 0, 0);
    built.root.position.set(start.x, route.altitude, start.z);
    built.root.rotation.y = start.yaw;
    group.add(built.root);
    airliners.push({
      route,
      root: built.root,
      segmentIndex: start.segmentIndex,
      t: start.t,
      x: start.x,
      y: route.altitude,
      z: start.z,
      yaw: start.yaw,
      fanSpinners: built.fanSpinners,
      strobeMats: built.strobeMats,
    });
  });

  // =========================================================================
  // 5. MANY MOVING STREET & 1000KM HIGHWAY CARS, BIKES & BICYCLES
  // =========================================================================
  const highwayLoop: Vec2[] = [
    { x: HIGHWAY_1000KM.minX + 6, z: HIGHWAY_1000KM.maxZ - 6 },
    { x: HIGHWAY_1000KM.maxX - 6, z: HIGHWAY_1000KM.maxZ - 6 },
    { x: HIGHWAY_1000KM.maxX - 6, z: HIGHWAY_1000KM.minZ + 6 },
    { x: HIGHWAY_1000KM.minX + 6, z: HIGHWAY_1000KM.minZ + 6 },
  ];
  const revHighwayLoop: Vec2[] = [
    { x: HIGHWAY_1000KM.maxX + 6, z: HIGHWAY_1000KM.maxZ + 6 },
    { x: HIGHWAY_1000KM.minX - 6, z: HIGHWAY_1000KM.maxZ + 6 },
    { x: HIGHWAY_1000KM.minX - 6, z: HIGHWAY_1000KM.minZ - 6 },
    { x: HIGHWAY_1000KM.maxX + 6, z: HIGHWAY_1000KM.minZ - 6 },
  ];
  const cityColors = [0xd93829, 0x1d4ed8, 0xf4b41a, 0x16a34a, 0xf8fafc, 0x7c3aed, 0xea580c, 0x0ea5e9];

  // 16 Fast Highway Cars cruising the 1000km Ring
  for (let i = 0; i < 16; i++) {
    const useRev = i % 2 === 1;
    const wp = useRev ? revHighwayLoop : highwayLoop;
    const seg = i % 4;
    const t0 = (i * 0.23) % 1;
    const pos = advanceRoutePoint(wp, seg, t0, 0, 0);
    const car = createQuickCarMesh(cityColors[i % cityColors.length]);
    car.root.position.set(pos.x, sampleHighwayBridgeHeight(pos.x, pos.z) ?? 0.08, pos.z);
    car.root.rotation.y = pos.yaw;
    group.add(car.root);
    traffic.push({
      root: car.root,
      waypoints: wp,
      segmentIndex: pos.segmentIndex,
      t: pos.t,
      speed: 26 + (i % 4) * 5,
      yaw: pos.yaw,
      onHighway: true,
      wheelSpinners: car.wheels,
    });
  }

  // 8 Moving City Motorcycles + 8 Moving Bicycles along the 10-city avenues & Sports Complex
  const bikeLoop: Vec2[] = [
    { x: 500, z: 30 },
    { x: 1080, z: 30 },
    { x: 1080, z: 425 },
    { x: 500, z: 425 },
  ];
  for (let i = 0; i < 8; i++) {
    const pos = advanceRoutePoint(bikeLoop, i % 4, (i * 0.27) % 1, 0, 0);
    const bk = createQuickBikeMesh(cityColors[(i + 2) % cityColors.length]);
    bk.root.position.set(pos.x, 0.08, pos.z);
    bk.root.rotation.y = pos.yaw;
    group.add(bk.root);
    traffic.push({
      root: bk.root,
      waypoints: bikeLoop,
      segmentIndex: pos.segmentIndex,
      t: pos.t,
      speed: 17 + (i % 3) * 3,
      yaw: pos.yaw,
      onHighway: false,
      wheelSpinners: bk.wheels,
    });
  }

  const cycleLoop: Vec2[] = [
    { x: 520, z: -82 },
    { x: 1060, z: -82 },
    { x: 1060, z: 182 },
    { x: 520, z: 182 },
  ];
  for (let i = 0; i < 8; i++) {
    const pos = advanceRoutePoint(cycleLoop, i % 4, (i * 0.31) % 1, 0, 0);
    const cy = createBicycleRig(cityColors[(i + 4) % cityColors.length], contactShadowTex);
    cy.riderGroup.visible = true;
    cy.root.position.set(pos.x, 0.08, pos.z);
    cy.root.rotation.y = pos.yaw;
    group.add(cy.root);
    traffic.push({
      root: cy.root,
      waypoints: cycleLoop,
      segmentIndex: pos.segmentIndex,
      t: pos.t,
      speed: 7.5 + (i % 3) * 1.5,
      yaw: pos.yaw,
      onHighway: false,
      wheelSpinners: cy.wheelSpinners,
    });
  }

  const update = (dt: number, elapsed: number) => {
    // Animate Giant Passenger Airliners flying smoothly across the sky
    for (const al of airliners) {
      const next = advanceRoutePoint(al.route.waypoints, al.segmentIndex, al.t, al.route.speed, dt);
      al.segmentIndex = next.segmentIndex;
      al.t = next.t;
      al.x = next.x;
      al.z = next.z;
      al.y = al.route.altitude + Math.sin(elapsed * 0.4 + al.route.altitude) * 1.2;
      let diff = next.yaw - al.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      al.yaw += diff * Math.min(dt * 3.0, 1);

      al.root.position.set(al.x, al.y, al.z);
      al.root.rotation.y = al.yaw;
      al.root.rotation.z = THREE.MathUtils.clamp(-diff * 0.35, -0.22, 0.22);

      for (const f of al.fanSpinners) f.rotation.z += dt * 28;
      const blink = Math.sin(elapsed * 6 + al.route.altitude) > 0.65;
      al.strobeMats[0].color.setHex(blink ? 0xffffff : 0xff2b20);
      al.strobeMats[1].color.setHex(blink ? 0xffffff : 0x22c55e);
    }

    // Animate Highway Cars, City Bikes & Bicycles
    for (const tr of traffic) {
      const next = advanceRoutePoint(tr.waypoints, tr.segmentIndex, tr.t, tr.speed, dt);
      tr.segmentIndex = next.segmentIndex;
      tr.t = next.t;
      let diff = next.yaw - tr.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      tr.yaw += diff * Math.min(dt * 8, 1);
      const y = tr.onHighway ? (sampleHighwayBridgeHeight(next.x, next.z) ?? 0.08) : 0.08;
      tr.root.position.set(next.x, y, next.z);
      tr.root.rotation.y = tr.yaw;
      const spin = (tr.speed * dt) / 0.36;
      for (const w of tr.wheelSpinners) w.rotation.x += spin;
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

  return { group, colliders, showroomVehicles, airliners, update, dispose };
}
