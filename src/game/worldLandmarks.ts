import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';
import type { EnterableHouse } from './enterableHouses';
import type { CityTexturePack } from './textures';

export interface TargetBoard {
  pivot: THREE.Group;
  hitCenter: THREE.Vector3;
  downTimer: number; // > 0 when knocked down
}

export interface BuiltLandmarks {
  group: THREE.Group;
  colliders: ColliderBox[];
  enterableBuildings: EnterableHouse[];
  targets: TargetBoard[];
  policeRedLight: THREE.MeshStandardMaterial;
  policeBlueLight: THREE.MeshStandardMaterial;
  businessmanArm: THREE.Group;
  dispose: () => void;
}

function makeSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  fgHex: string,
  accentHex: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = fgHex;
  ctx.font = '700 66px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width / 2, subtitle ? 68 : 82);

  if (subtitle) {
    ctx.fillStyle = accentHex;
    ctx.font = '600 28px sans-serif';
    ctx.fillText(subtitle, c.width / 2, 122);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function addSignBoard(
  parent: THREE.Group,
  tex: THREE.CanvasTexture,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  rotY = 0
) {
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.18),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.15 })
  );
  board.position.set(x, y, z);
  board.rotation.y = rotY;
  board.castShadow = true;
  parent.add(board);
}

export function buildCityLandmarks(textures: CityTexturePack): BuiltLandmarks {
  const group = new THREE.Group();
  group.name = 'CityLandmarks';
  const colliders: ColliderBox[] = [];
  const enterableBuildings: EnterableHouse[] = [];
  const targets: TargetBoard[] = [];

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xc8c0b2, roughness: 0.86 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.4, metalness: 0.78 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b6782,
    roughness: 0.08,
    metalness: 0.5,
    clearcoat: 1.0,
  });

  // ==========================================================
  // 1. POLICE STATION at West Block (-42, 0) facing East (+X)
  // ==========================================================
  const policeGroup = new THREE.Group();
  policeGroup.position.set(-42, 0.08, 0);

  const policeWallMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.78 });
  const policeNavyMat = new THREE.MeshStandardMaterial({ color: 0x1e3858, roughness: 0.55, metalness: 0.18 });
  const policeRedLight = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xff2218,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const policeBlueLight = new THREE.MeshStandardMaterial({
    color: 0x2b7fff,
    emissive: 0x1c6eff,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  // Hollow enterable Police Station (13.5 x 15.6, doorway facing East +X)
  const pW = 13.5;
  const pD = 15.6;
  const pH = 9.0;
  const pWallT = 0.5;
  const pDoorW = 3.8;

  const pFloor = new THREE.Mesh(
    new THREE.BoxGeometry(pW - 0.1, 0.14, pD - 0.1),
    new THREE.MeshStandardMaterial({ color: 0xb5bec9, roughness: 0.72 })
  );
  pFloor.position.y = 0.07;
  pFloor.receiveShadow = true;
  policeGroup.add(pFloor);

  // Back (West), North, South walls
  const pBack = new THREE.Mesh(new THREE.BoxGeometry(pWallT, pH, pD), policeWallMat);
  pBack.position.set(-pW / 2 + pWallT / 2, pH / 2, 0);
  pBack.castShadow = true;
  pBack.receiveShadow = true;
  policeGroup.add(pBack);

  const pNorth = new THREE.Mesh(new THREE.BoxGeometry(pW, pH, pWallT), policeWallMat);
  pNorth.position.set(0, pH / 2, -pD / 2 + pWallT / 2);
  pNorth.castShadow = true;
  policeGroup.add(pNorth);

  const pSouth = new THREE.Mesh(new THREE.BoxGeometry(pW, pH, pWallT), policeWallMat);
  pSouth.position.set(0, pH / 2, pD / 2 - pWallT / 2);
  pSouth.castShadow = true;
  policeGroup.add(pSouth);

  // Front (East) wall split around wide open doorway
  const pSideZ = (pD - pDoorW) / 2;
  const pFrontX = pW / 2 - pWallT / 2;
  const pFrontN = new THREE.Mesh(new THREE.BoxGeometry(pWallT, pH, pSideZ), policeWallMat);
  pFrontN.position.set(pFrontX, pH / 2, -pD / 2 + pSideZ / 2);
  pFrontN.castShadow = true;
  policeGroup.add(pFrontN);

  const pFrontS = new THREE.Mesh(new THREE.BoxGeometry(pWallT, pH, pSideZ), policeWallMat);
  pFrontS.position.set(pFrontX, pH / 2, pD / 2 - pSideZ / 2);
  pFrontS.castShadow = true;
  policeGroup.add(pFrontS);

  const pLintel = new THREE.Mesh(new THREE.BoxGeometry(pWallT + 0.1, pH - 3.3, pDoorW + 0.1), policeNavyMat);
  pLintel.position.set(pFrontX, 3.3 + (pH - 3.3) / 2, 0);
  policeGroup.add(pLintel);

  // Auto-opening double glass doors on Police Station
  const pLeafW = pDoorW / 2 - 0.04;
  const pDoorGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8cc2e8,
    roughness: 0.12,
    metalness: 0.35,
    transparent: true,
    opacity: 0.72,
  });
  const pDoorLeft = new THREE.Group();
  pDoorLeft.position.set(pFrontX, 0.12, -pDoorW / 2);
  const pLeafL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.18, pLeafW), pDoorGlassMat);
  pLeafL.position.set(0, 1.59, pLeafW / 2);
  pDoorLeft.add(pLeafL);
  policeGroup.add(pDoorLeft);

  const pDoorRight = new THREE.Group();
  pDoorRight.position.set(pFrontX, 0.12, pDoorW / 2);
  const pLeafR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.18, pLeafW), pDoorGlassMat);
  pLeafR.position.set(0, 1.59, -pLeafW / 2);
  pDoorRight.add(pLeafR);
  policeGroup.add(pDoorRight);

  // Interior Police Reception Desk & Holding Cell Bars
  const pDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 4.4), policeNavyMat);
  pDesk.position.set(-1.5, 0.62, 0);
  pDesk.castShadow = true;
  policeGroup.add(pDesk);

  for (let bz = -6.2; bz <= -2.2; bz += 0.85) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 8), darkMetalMat);
    bar.position.set(-3.2, 2.0, bz);
    policeGroup.add(bar);
  }

  const pCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.32, 6.2), policeNavyMat);
  pCanopy.position.set(7.9, 3.85, 0);
  pCanopy.castShadow = true;
  policeGroup.add(pCanopy);

  // Hideable Roof + Siren Lightbar (hides when player walks inside!)
  const pRoofGroup = new THREE.Group();
  const pRoofSlab = new THREE.Mesh(new THREE.BoxGeometry(pW + 0.6, 0.9, pD + 0.6), policeNavyMat);
  pRoofSlab.position.y = pH + 0.1;
  pRoofSlab.castShadow = true;
  pRoofGroup.add(pRoofSlab);

  const pBarBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 3.2), darkMetalMat);
  pBarBase.position.set(5.2, pH + 0.72, 0);
  pRoofGroup.add(pBarBase);
  const pRed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 1.1), policeRedLight);
  pRed.position.set(5.2, pH + 1.07, -0.9);
  pRoofGroup.add(pRed);
  const pBlue = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 1.1), policeBlueLight);
  pBlue.position.set(5.2, pH + 1.07, 0.9);
  pRoofGroup.add(pBlue);
  policeGroup.add(pRoofGroup);

  // Windows along East face
  [-5.2, 5.2].forEach((wz) => {
    [3.2, 6.1].forEach((wy) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.7, 2.2), glassMat);
      win.position.set(6.78, wy, wz);
      policeGroup.add(win);
    });
  });

  const policeSignTex = makeSignTexture('POLICE', 'ENTERABLE PRECINCT', '#182f4c', '#ffffff', '#6cb4ff');
  addSignBoard(policeGroup, policeSignTex, 7.6, 2.0, 7.02, 7.4, 0, Math.PI / 2);

  // Parked Police Patrol Cruiser right outside front apron
  const cruiser = new THREE.Group();
  cruiser.position.set(10.0, 0.04, 4.2);
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 4.1), policeWallMat);
  cBody.position.y = 0.72;
  cBody.castShadow = true;
  cruiser.add(cBody);
  const cHood = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.67, 1.35), policeNavyMat);
  cHood.position.set(0, 0.72, 1.2);
  cruiser.add(cHood);
  const cCabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.56, 1.95), policeNavyMat);
  cCabin.position.set(0, 1.3, -0.15);
  cCabin.castShadow = true;
  cruiser.add(cCabin);
  const cSirenR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.25), policeRedLight);
  cSirenR.position.set(-0.32, 1.66, -0.15);
  cruiser.add(cSirenR);
  const cSirenB = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.25), policeBlueLight);
  cSirenB.position.set(0.32, 1.66, -0.15);
  cruiser.add(cSirenB);
  const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12);
  tireGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.9 });
  [
    [-0.95, 1.2],
    [0.95, 1.2],
    [-0.95, -1.2],
    [0.95, -1.2],
  ].forEach(([wx, wz]) => {
    const t = new THREE.Mesh(tireGeo, tireMat);
    t.position.set(wx, 0.36, wz);
    cruiser.add(t);
  });
  policeGroup.add(cruiser);

  group.add(policeGroup);
  // Hollow 4-wall colliders for Police Station (open East doorway!)
  colliders.push({ minX: -48.75, maxX: -48.25, minZ: -7.8, maxZ: 7.8, height: pH });
  colliders.push({ minX: -48.75, maxX: -35.25, minZ: -7.8, maxZ: -7.3, height: pH });
  colliders.push({ minX: -48.75, maxX: -35.25, minZ: 7.3, maxZ: 7.8, height: pH });
  colliders.push({ minX: -35.75, maxX: -35.25, minZ: -7.8, maxZ: -pDoorW / 2, height: pH });
  colliders.push({ minX: -35.75, maxX: -35.25, minZ: pDoorW / 2, maxZ: 7.8, height: pH });
  enterableBuildings.push({
    id: 'police_station',
    name: 'Police Station',
    centerX: -42,
    centerZ: 0,
    width: pW,
    depth: pD,
    doorDir: 'east',
    isPlayerHome: false,
    roofGroup: pRoofGroup,
    door: {
      doorWorldPos: new THREE.Vector3(-42 + pFrontX, 0.2, 0),
      leftPivot: pDoorLeft,
      rightPivot: pDoorRight,
      openAmount: 0,
      openAngle: Math.PI * 0.52,
      hingeAxis: 'y',
    },
    insideBounds: { minX: -48.4, maxX: -35.5, minZ: -7.4, maxZ: 7.4 },
    interiorNpcSpawn: new THREE.Vector3(-45.2, 0.2, 0),
  });

  // ==========================================================
  // 2. BUSINESSMAN SHOP at East Block (42, 0) facing West (-X)
  // ==========================================================
  const shopGroup = new THREE.Group();
  shopGroup.position.set(42, 0.08, 0);

  const shopWallMat = new THREE.MeshStandardMaterial({ color: 0xece3d4, roughness: 0.72 });
  const shopTrimMat = new THREE.MeshStandardMaterial({ color: 0x26323e, roughness: 0.45, metalness: 0.3 });
  const shopGoldMat = new THREE.MeshStandardMaterial({ color: 0xdca133, roughness: 0.32, metalness: 0.72 });

  // Hollow enterable City Shop (13.2 x 15.2, doorway facing West -X)
  const sW = 13.2;
  const sD = 15.2;
  const sH = 8.4;
  const sWallT = 0.5;
  const sDoorW = 3.8;

  const sFloor = new THREE.Mesh(
    new THREE.BoxGeometry(sW - 0.1, 0.14, sD - 0.1),
    new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.68 })
  );
  sFloor.position.y = 0.07;
  sFloor.receiveShadow = true;
  shopGroup.add(sFloor);

  const sBack = new THREE.Mesh(new THREE.BoxGeometry(sWallT, sH, sD), shopWallMat);
  sBack.position.set(sW / 2 - sWallT / 2, sH / 2, 0);
  sBack.castShadow = true;
  shopGroup.add(sBack);

  const sNorth = new THREE.Mesh(new THREE.BoxGeometry(sW, sH, sWallT), shopWallMat);
  sNorth.position.set(0, sH / 2, -sD / 2 + sWallT / 2);
  sNorth.castShadow = true;
  shopGroup.add(sNorth);

  const sSouth = new THREE.Mesh(new THREE.BoxGeometry(sW, sH, sWallT), shopWallMat);
  sSouth.position.set(0, sH / 2, sD / 2 - sWallT / 2);
  sSouth.castShadow = true;
  shopGroup.add(sSouth);

  const sSideZ = (sD - sDoorW) / 2;
  const sFrontX = -sW / 2 + sWallT / 2;
  const sFrontN = new THREE.Mesh(new THREE.BoxGeometry(sWallT, sH, sSideZ), shopWallMat);
  sFrontN.position.set(sFrontX, sH / 2, -sD / 2 + sSideZ / 2);
  sFrontN.castShadow = true;
  shopGroup.add(sFrontN);

  const sFrontS = new THREE.Mesh(new THREE.BoxGeometry(sWallT, sH, sSideZ), shopWallMat);
  sFrontS.position.set(sFrontX, sH / 2, sD / 2 - sSideZ / 2);
  sFrontS.castShadow = true;
  shopGroup.add(sFrontS);

  const sLintel = new THREE.Mesh(new THREE.BoxGeometry(sWallT + 0.1, sH - 3.3, sDoorW + 0.1), shopTrimMat);
  sLintel.position.set(sFrontX, 3.3 + (sH - 3.3) / 2, 0);
  shopGroup.add(sLintel);

  // Auto-opening double glass doors on City Shop
  const sLeafW = sDoorW / 2 - 0.04;
  const sDoorLeft = new THREE.Group();
  sDoorLeft.position.set(sFrontX, 0.12, -sDoorW / 2);
  const sLeafL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.18, sLeafW), pDoorGlassMat);
  sLeafL.position.set(0, 1.59, sLeafW / 2);
  sDoorLeft.add(sLeafL);
  shopGroup.add(sDoorLeft);

  const sDoorRight = new THREE.Group();
  sDoorRight.position.set(sFrontX, 0.12, sDoorW / 2);
  const sLeafR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.18, sLeafW), pDoorGlassMat);
  sLeafR.position.set(0, 1.59, -sLeafW / 2);
  sDoorRight.add(sLeafR);
  shopGroup.add(sDoorRight);

  // Interior Checkout Counter & Gold Product Shelves
  const innerCounter = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.05, 5.2), shopTrimMat);
  innerCounter.position.set(2.4, 0.6, 0);
  innerCounter.castShadow = true;
  shopGroup.add(innerCounter);

  [-4.2, 4.2].forEach((sz) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.9, 0.8), darkMetalMat);
    shelf.position.set(1.2, 1.0, sz);
    shopGroup.add(shelf);
    const goldItem = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.5), shopGoldMat);
    goldItem.position.set(1.2, 2.25, sz);
    shopGroup.add(goldItem);
  });

  // Hideable Roof Crown
  const sRoofGroup = new THREE.Group();
  const sCrown = new THREE.Mesh(new THREE.BoxGeometry(sW + 0.6, 0.95, sD + 0.6), shopTrimMat);
  sCrown.position.y = sH + 0.15;
  sRoofGroup.add(sCrown);
  shopGroup.add(sRoofGroup);

  // Striped Awning
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.18, 12.2),
    new THREE.MeshStandardMaterial({ map: textures.awningStripe, roughness: 0.8 })
  );
  awning.position.set(-7.65, 3.7, 0);
  awning.rotation.z = 0.24;
  awning.castShadow = true;
  shopGroup.add(awning);

  const shopSignTex = makeSignTexture('CITY SHOP', 'ENTERABLE MART', '#1b2630', '#ffffff', '#f0b43c');
  addSignBoard(shopGroup, shopSignTex, 8.8, 2.1, -6.92, 6.2, 0, -Math.PI / 2);

  // Outdoor display counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 3.4), shopTrimMat);
  counter.position.set(-7.8, 0.5, 3.6);
  counter.castShadow = true;
  shopGroup.add(counter);

  const displayBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.7), shopGoldMat);
  displayBox.position.set(-7.8, 1.28, 3.1);
  shopGroup.add(displayBox);

  // Welcoming Businessman NPC standing outside the shop (suit, red tie, briefcase)
  const businessman = new THREE.Group();
  businessman.position.set(-8.6, 0.02, -2.1);
  businessman.rotation.y = -Math.PI / 2;

  const suitMat = new THREE.MeshStandardMaterial({ color: 0x202c3d, roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.8 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xc2382f, roughness: 0.6 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a782, roughness: 0.62 });

  const bmLegs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.82, 0.24), suitMat);
  bmLegs.position.y = 0.41;
  bmLegs.castShadow = true;
  businessman.add(bmLegs);

  const bmTorso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.28), suitMat);
  bmTorso.position.y = 1.12;
  bmTorso.castShadow = true;
  businessman.add(bmTorso);

  const bmShirt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.3), shirtMat);
  bmShirt.position.set(0, 1.18, 0.01);
  businessman.add(bmShirt);

  const bmTie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.32), tieMat);
  bmTie.position.set(0, 1.14, 0.02);
  businessman.add(bmTie);

  const bmHead = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.3), skinMat);
  bmHead.position.y = 1.62;
  bmHead.castShadow = true;
  businessman.add(bmHead);

  const bmHair = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.1, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x231d19, roughness: 0.85 })
  );
  bmHair.position.y = 1.8;
  businessman.add(bmHair);

  // Briefcase arm + waving right arm
  const bmLeftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), suitMat);
  bmLeftArm.position.set(-0.34, 1.08, 0);
  businessman.add(bmLeftArm);

  const briefcase = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.42, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x5c3a24, roughness: 0.55 })
  );
  briefcase.position.set(-0.42, 0.68, 0.05);
  briefcase.castShadow = true;
  businessman.add(briefcase);

  const businessmanArm = new THREE.Group();
  businessmanArm.position.set(0.34, 1.32, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.14), suitMat);
  rightArmMesh.position.y = -0.24;
  businessmanArm.add(rightArmMesh);
  businessman.add(businessmanArm);

  shopGroup.add(businessman);
  group.add(shopGroup);
  // Hollow 4-wall colliders for City Shop (open West doorway!)
  colliders.push({ minX: 48.1, maxX: 48.6, minZ: -7.6, maxZ: 7.6, height: sH });
  colliders.push({ minX: 35.4, maxX: 48.6, minZ: -7.6, maxZ: -7.1, height: sH });
  colliders.push({ minX: 35.4, maxX: 48.6, minZ: 7.1, maxZ: 7.6, height: sH });
  colliders.push({ minX: 35.4, maxX: 35.9, minZ: -7.6, maxZ: -sDoorW / 2, height: sH });
  colliders.push({ minX: 35.4, maxX: 35.9, minZ: sDoorW / 2, maxZ: 7.6, height: sH });
  enterableBuildings.push({
    id: 'city_shop',
    name: 'City Shop',
    centerX: 42,
    centerZ: 0,
    width: sW,
    depth: sD,
    doorDir: 'west',
    isPlayerHome: false,
    roofGroup: sRoofGroup,
    door: {
      doorWorldPos: new THREE.Vector3(42 + sFrontX, 0.2, 0),
      leftPivot: sDoorLeft,
      rightPivot: sDoorRight,
      openAmount: 0,
      openAngle: Math.PI * 0.52,
      hingeAxis: 'y',
      invertSwing: true,
    },
    insideBounds: { minX: 35.7, maxX: 48.2, minZ: -7.2, maxZ: 7.2 },
    interiorNpcSpawn: new THREE.Vector3(45.5, 0.2, 0),
  });

  // Note: Player's Home (My Home) and 5 neighbor houses are built in enterableHouses.ts with open doorways.

  // ==========================================================
  // 4. ARMY CAMP at North Clearing (0, -68) with Shooting Targets
  // ==========================================================
  const armyGroup = new THREE.Group();
  armyGroup.position.set(0, 0.02, -68);

  const gravelMat = new THREE.MeshStandardMaterial({ color: 0x8f826c, roughness: 0.95 });
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x525e3c, roughness: 0.86 });
  const khakiMat = new THREE.MeshStandardMaterial({ color: 0x9b8e68, roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6f5036, roughness: 0.88 });

  const campGround = new THREE.Mesh(new THREE.BoxGeometry(40, 0.12, 26), gravelMat);
  campGround.position.y = -0.02;
  campGround.receiveShadow = true;
  armyGroup.add(campGround);

  // Two Olive Military Canvas Tents
  [-11.5, -2.5].forEach((tx) => {
    const tent = new THREE.Group();
    tent.position.set(tx, 0, -2.5);

    const tBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 5.2), oliveMat);
    tBase.position.y = 1.1;
    tBase.castShadow = true;
    tBase.receiveShadow = true;
    tent.add(tBase);

    const tRoof = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.3, 4), khakiMat);
    tRoof.rotation.y = Math.PI / 4;
    tRoof.scale.set(1.12, 1, 0.86);
    tRoof.position.y = 3.2;
    tRoof.castShadow = true;
    tent.add(tRoof);

    const flap = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.9, 0.18), darkMetalMat);
    flap.position.set(0, 0.95, 2.62);
    tent.add(flap);

    armyGroup.add(tent);
  });

  // Wooden Watchtower on West side of camp
  const tower = new THREE.Group();
  tower.position.set(-16.5, 0, 7.5);
  [
    [-1.1, -1.1],
    [1.1, -1.1],
    [-1.1, 1.1],
    [1.1, 1.1],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 6.2, 0.26), woodMat);
    post.position.set(px, 3.1, pz);
    post.castShadow = true;
    tower.add(post);
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 3.2), woodMat);
  deck.position.y = 5.4;
  deck.castShadow = true;
  tower.add(deck);
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 3.4), oliveMat);
  tTop.position.y = 7.4;
  tower.add(tTop);
  armyGroup.add(tower);

  // Sandbag Barricade Wall along entrance
  [-12, -8, 6, 10, 14].forEach((bx) => {
    const bagRow = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.95), khakiMat);
    bagRow.position.set(bx, 0.42, 10.5);
    bagRow.castShadow = true;
    bagRow.receiveShadow = true;
    armyGroup.add(bagRow);
  });

  // Camp Gate Signboard
  const armySignTex = makeSignTexture('ARMY CAMP', 'TRAINING BASE', '#2c3622', '#f4f0e2', '#e0b84e');
  addSignBoard(armyGroup, armySignTex, 7.2, 2.0, 0, 4.6, 11.2, 0);
  [-3.8, 3.8].forEach((gx) => {
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.2, 0.28), darkMetalMat);
    pole.position.set(gx, 2.6, 11.2);
    pole.castShadow = true;
    armyGroup.add(pole);
  });

  // Parked Olive Military Truck inside camp
  const truck = new THREE.Group();
  truck.position.set(14.5, 0.04, 2.5);
  const trCab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.8, 2.2), oliveMat);
  trCab.position.set(0, 1.45, 1.7);
  trCab.castShadow = true;
  truck.add(trCab);
  const trBed = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.9, 4.0), khakiMat);
  trBed.position.set(0, 1.55, -1.5);
  trBed.castShadow = true;
  truck.add(trBed);
  [
    [-1.2, 1.9],
    [1.2, 1.9],
    [-1.2, -2.0],
    [1.2, -2.0],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(tireGeo, tireMat);
    w.scale.setScalar(1.3);
    w.position.set(wx, 0.46, wz);
    truck.add(w);
  });
  armyGroup.add(truck);

  // 3 Interactive Pop-Up Bullseye Shooting Targets on East Side of Camp
  const targetOuterMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.7 });
  const targetRedMat = new THREE.MeshStandardMaterial({ color: 0xd9382c, roughness: 0.65 });

  [5.2, 8.8, 12.4].forEach((tx) => {
    const pivot = new THREE.Group();
    pivot.position.set(tx, 0.1, -9.2);

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 0.18), woodMat);
    post.position.y = 0.7;
    pivot.add(post);

    const board = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.14, 18), targetOuterMat);
    board.rotation.x = Math.PI / 2;
    board.position.y = 1.9;
    board.castShadow = true;
    pivot.add(board);

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 18), targetRedMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.9;
    pivot.add(ring);

    const bullseye = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 14), targetOuterMat);
    bullseye.rotation.x = Math.PI / 2;
    bullseye.position.y = 1.9;
    pivot.add(bullseye);

    armyGroup.add(pivot);

    targets.push({
      pivot,
      hitCenter: new THREE.Vector3(tx, 2.0, -68 - 9.2),
      downTimer: 0,
    });
  });

  // ==========================================================
  // 5. INDIAN BANK at (42, -92) facing South (+Z) — Enterable with Auto Doors!
  // ==========================================================
  const bankGroup = new THREE.Group();
  bankGroup.position.set(42, 0.08, -92);
  const bW = 18;
  const bD = 14;
  const bH = 9.6;
  const bWallT = 0.55;
  const bDoorW = 4.2;

  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.35, metalness: 0.12 });
  const bankGoldMat = new THREE.MeshStandardMaterial({ color: 0xdca133, roughness: 0.28, metalness: 0.82 });
  const bankNavyMat = new THREE.MeshStandardMaterial({ color: 0x16382b, roughness: 0.48, metalness: 0.25 });

  const bFloor = new THREE.Mesh(
    new THREE.BoxGeometry(bW - 0.1, 0.16, bD - 0.1),
    new THREE.MeshStandardMaterial({ color: 0xe3dccd, roughness: 0.32 })
  );
  bFloor.position.y = 0.08;
  bFloor.receiveShadow = true;
  bankGroup.add(bFloor);

  // Back (North), West, East walls
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bWallT), marbleMat);
  bBack.position.set(0, bH / 2, -bD / 2 + bWallT / 2);
  bBack.castShadow = true;
  bankGroup.add(bBack);
  const bWest = new THREE.Mesh(new THREE.BoxGeometry(bWallT, bH, bD), marbleMat);
  bWest.position.set(-bW / 2 + bWallT / 2, bH / 2, 0);
  bWest.castShadow = true;
  bankGroup.add(bWest);
  const bEast = new THREE.Mesh(new THREE.BoxGeometry(bWallT, bH, bD), marbleMat);
  bEast.position.set(bW / 2 - bWallT / 2, bH / 2, 0);
  bEast.castShadow = true;
  bankGroup.add(bEast);

  // Front (South, +Z) wall split around auto-opening glass doors
  const bSideW = (bW - bDoorW) / 2;
  const bFrontZ = bD / 2 - bWallT / 2;
  const bFL = new THREE.Mesh(new THREE.BoxGeometry(bSideW, bH, bWallT), marbleMat);
  bFL.position.set(-bW / 2 + bSideW / 2, bH / 2, bFrontZ);
  bankGroup.add(bFL);
  const bFR = new THREE.Mesh(new THREE.BoxGeometry(bSideW, bH, bWallT), marbleMat);
  bFR.position.set(bW / 2 - bSideW / 2, bH / 2, bFrontZ);
  bankGroup.add(bFR);
  const bLintel = new THREE.Mesh(new THREE.BoxGeometry(bDoorW + 0.1, bH - 3.6, bWallT + 0.12), bankNavyMat);
  bLintel.position.set(0, 3.6 + (bH - 3.6) / 2, bFrontZ);
  bankGroup.add(bLintel);

  // Decorative classical bank columns out front
  [-7.2, -3.4, 3.4, 7.2].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, bH - 0.5, 12), marbleMat);
    col.position.set(cx, (bH - 0.5) / 2, bD / 2 + 0.85);
    col.castShadow = true;
    bankGroup.add(col);
  });

  // Auto-opening double glass doors on Indian Bank
  const bLeafW = bDoorW / 2 - 0.05;
  const bDoorLeft = new THREE.Group();
  bDoorLeft.position.set(-bDoorW / 2, 0.14, bFrontZ);
  const bLeafL = new THREE.Mesh(new THREE.BoxGeometry(bLeafW, 3.45, 0.14), pDoorGlassMat);
  bLeafL.position.set(bLeafW / 2, 1.72, 0);
  bDoorLeft.add(bLeafL);
  bankGroup.add(bDoorLeft);

  const bDoorRight = new THREE.Group();
  bDoorRight.position.set(bDoorW / 2, 0.14, bFrontZ);
  const bLeafR = new THREE.Mesh(new THREE.BoxGeometry(bLeafW, 3.45, 0.14), pDoorGlassMat);
  bLeafR.position.set(-bLeafW / 2, 1.72, 0);
  bDoorRight.add(bLeafR);
  bankGroup.add(bDoorRight);

  // Interior Teller Counter & Golden Vault Door
  const bCounter = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.25, 1.4), bankNavyMat);
  bCounter.position.set(0, 0.72, -1.6);
  bankGroup.add(bCounter);
  const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.35, 16), bankGoldMat);
  vaultDoor.rotation.x = Math.PI / 2;
  vaultDoor.position.set(0, 2.8, -bD / 2 + 0.65);
  bankGroup.add(vaultDoor);

  // Hideable Roof + Gold Trim
  const bRoofGroup = new THREE.Group();
  const bRoof = new THREE.Mesh(new THREE.BoxGeometry(bW + 1.8, 1.1, bD + 2.4), bankNavyMat);
  bRoof.position.set(0, bH + 0.35, 0.6);
  bRoof.castShadow = true;
  bRoofGroup.add(bRoof);
  const bGoldBand = new THREE.Mesh(new THREE.BoxGeometry(bW + 2.0, 0.35, bD + 2.6), bankGoldMat);
  bGoldBand.position.set(0, bH + 0.95, 0.6);
  bRoofGroup.add(bGoldBand);
  bankGroup.add(bRoofGroup);

  const bankSignTex = makeSignTexture('INDIAN BANK', 'DEPOSIT · WITHDRAW · ATM', '#113025', '#ffd24a', '#ffd24a');
  addSignBoard(bankGroup, bankSignTex, 10.6, 2.3, 0, 7.6, bD / 2 + 1.35, 0);

  group.add(bankGroup);

  // Hollow wall colliders for Indian Bank (open South doorway!)
  colliders.push({ minX: 42 - bW / 2, maxX: 42 + bW / 2, minZ: -92 - bD / 2, maxZ: -92 - bD / 2 + bWallT, height: bH });
  colliders.push({ minX: 42 - bW / 2, maxX: 42 - bW / 2 + bWallT, minZ: -92 - bD / 2, maxZ: -92 + bD / 2, height: bH });
  colliders.push({ minX: 42 + bW / 2 - bWallT, maxX: 42 + bW / 2, minZ: -92 - bD / 2, maxZ: -92 + bD / 2, height: bH });
  colliders.push({ minX: 42 - bW / 2, maxX: 42 - bDoorW / 2, minZ: -92 + bD / 2 - bWallT, maxZ: -92 + bD / 2, height: bH });
  colliders.push({ minX: 42 + bDoorW / 2, maxX: 42 + bW / 2, minZ: -92 + bD / 2 - bWallT, maxZ: -92 + bD / 2, height: bH });

  enterableBuildings.push({
    id: 'indian_bank',
    name: 'INDIAN BANK',
    centerX: 42,
    centerZ: -92,
    width: bW,
    depth: bD,
    doorDir: 'south',
    isPlayerHome: true, // peaceful bank hall!
    roofGroup: bRoofGroup,
    door: {
      doorWorldPos: new THREE.Vector3(42, 0.2, -92 + bD / 2),
      leftPivot: bDoorLeft,
      rightPivot: bDoorRight,
      openAmount: 0,
      openAngle: Math.PI * 0.52,
      hingeAxis: 'y',
      invertSwing: true,
    },
    insideBounds: {
      minX: 42 - bW / 2 + 0.6,
      maxX: 42 + bW / 2 - 0.6,
      minZ: -92 - bD / 2 + 0.6,
      maxZ: -92 + bD / 2 - 0.6,
    },
    interiorNpcSpawn: new THREE.Vector3(42, 0.2, -95.2),
  });

  group.add(armyGroup);
  // Subtle colliders for the two tents & truck
  colliders.push({ minX: -15.2, maxX: -7.8, minZ: -73.4, maxZ: -67.6, height: 4 });
  colliders.push({ minX: -6.2, maxX: 1.2, minZ: -73.4, maxZ: -67.6, height: 4 });
  colliders.push({ minX: 13.0, maxX: 16.0, minZ: -69.5, maxZ: -61.5, height: 3 });

  const dispose = () => {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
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
    targets,
    policeRedLight,
    policeBlueLight,
    businessmanArm,
    dispose,
  };
}
