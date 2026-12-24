import * as THREE from 'three';
import type { ColliderBox } from './cityBuilder';
import type { CityTexturePack } from './textures';

export interface AutoDoor {
  doorWorldPos: THREE.Vector3;
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
  openAmount: number; // 0 = closed, 1 = open
  openAngle: number; // radians to swing each leaf
  hingeAxis: 'y';
  invertSwing?: boolean;
}

export interface EnterableHouse {
  id: string;
  name: string;
  centerX: number;
  centerZ: number;
  width: number;
  depth: number;
  doorDir: 'north' | 'south' | 'east' | 'west';
  isPlayerHome: boolean;
  roofGroup: THREE.Group;
  door: AutoDoor;
  insideBounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  interiorNpcSpawn: THREE.Vector3;
}

export interface BuiltHouses {
  group: THREE.Group;
  houses: EnterableHouse[];
  colliders: ColliderBox[];
  dispose: () => void;
}

interface HouseSpec {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  wallColor: number;
  innerColor: number;
  roofColor: number;
  rugColor: number;
  doorDir: 'north' | 'south';
  isPlayerHome: boolean;
}

function makeHouseSign(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 140;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width / 2, 54);
  ctx.fillStyle = accentHex;
  ctx.font = '600 26px sans-serif';
  ctx.fillText(subtitle, c.width / 2, 102);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildEnterableHouses(textures: CityTexturePack): BuiltHouses {
  const group = new THREE.Group();
  group.name = 'EnterableHouses';

  const houses: EnterableHouse[] = [];
  const colliders: ColliderBox[] = [];

  const specs: HouseSpec[] = [
    {
      id: 'my_home',
      name: 'My Home',
      subtitle: 'SAFE · HEAL',
      x: 42,
      z: 42,
      width: 12.6,
      depth: 10.8,
      height: 4.6,
      wallColor: 0xf4ecde,
      innerColor: 0xfbf5ea,
      roofColor: 0xb65438,
      rugColor: 0x3b6e5c,
      doorDir: 'north',
      isPlayerHome: true,
    },
    {
      id: 'sharma_house',
      name: 'Sharma House',
      subtitle: 'ENTERABLE',
      x: -42,
      z: 42,
      width: 12.4,
      depth: 10.4,
      height: 4.5,
      wallColor: 0xf0d9c4,
      innerColor: 0xf9eee2,
      roofColor: 0x8f3f30,
      rugColor: 0x9b3e33,
      doorDir: 'north',
      isPlayerHome: false,
    },
    {
      id: 'blue_villa',
      name: 'Blue Villa',
      subtitle: 'ENTERABLE',
      x: 0,
      z: 42,
      width: 12.8,
      depth: 10.4,
      height: 4.6,
      wallColor: 0xd9e6f0,
      innerColor: 0xedf4fa,
      roofColor: 0x2c4f6e,
      rugColor: 0x2f5f87,
      doorDir: 'north',
      isPlayerHome: false,
    },
    {
      id: 'sun_house',
      name: 'Sun House',
      subtitle: 'ENTERABLE',
      x: 42,
      z: -42,
      width: 12.4,
      depth: 10.4,
      height: 4.5,
      wallColor: 0xf4e8be,
      innerColor: 0xfbf4dc,
      roofColor: 0xa66b28,
      rugColor: 0xc28a2d,
      doorDir: 'south',
      isPlayerHome: false,
    },
    {
      id: 'green_house',
      name: 'Green House',
      subtitle: 'ENTERABLE',
      x: -42,
      z: -42,
      width: 12.4,
      depth: 10.4,
      height: 4.5,
      wallColor: 0xdbe6d5,
      innerColor: 0xeef5ea,
      roofColor: 0x3b6342,
      rugColor: 0x4b7d53,
      doorDir: 'south',
      isPlayerHome: false,
    },
    {
      id: 'corner_house',
      name: 'Cafe House',
      subtitle: 'ENTERABLE',
      x: 0,
      z: -42,
      width: 12.8,
      depth: 10.4,
      height: 4.6,
      wallColor: 0xeadfd6,
      innerColor: 0xf7f1ec,
      roofColor: 0x5c3e32,
      rugColor: 0x734a3c,
      doorDir: 'south',
      isPlayerHome: false,
    },
  ];

  const woodFloorMat = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.72 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.68 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x4a5f78, roughness: 0.85 });
  const bedSheetMat = new THREE.MeshStandardMaterial({ color: 0xe6eef5, roughness: 0.88 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.45, metalness: 0.5 });
  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8cc2e8,
    emissive: 0x3d6682,
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.35,
  });
  const grassMat = new THREE.MeshStandardMaterial({ map: textures.grass, roughness: 0.92 });
  const yardMat = new THREE.MeshStandardMaterial({ color: 0xc8c0b2, roughness: 0.88 });
  const doorWidth = 3.2;
  const wallThick = 0.46;

  for (const spec of specs) {
    const hg = new THREE.Group();
    hg.position.set(spec.x, 0.08, spec.z);

    const hw = spec.width / 2;
    const hd = spec.depth / 2;
    const h = spec.height;

    const wallMat = new THREE.MeshStandardMaterial({ color: spec.wallColor, roughness: 0.82 });
    const innerMat = new THREE.MeshStandardMaterial({ color: spec.innerColor, roughness: 0.88 });
    const roofMat = new THREE.MeshStandardMaterial({ color: spec.roofColor, roughness: 0.74 });
    const rugMat = new THREE.MeshStandardMaterial({ color: spec.rugColor, roughness: 0.92 });

    // Lawn pad under every house
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 6.4, 0.08, spec.depth + 6.4),
      grassMat
    );
    lawn.position.y = 0.01;
    lawn.receiveShadow = true;
    hg.add(lawn);

    // Interior warm wooden floor slightly raised above lawn
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width - 0.15, 0.14, spec.depth - 0.15),
      woodFloorMat
    );
    floor.position.y = 0.07;
    floor.receiveShadow = true;
    hg.add(floor);

    // Center decorative rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.04, 3.6), rugMat);
    rug.position.set(0, 0.15, 0);
    rug.receiveShadow = true;
    hg.add(rug);

    // Side & Back hollow walls
    const backSign = spec.doorDir === 'north' ? 1 : -1;
    const frontSign = -backSign;

    // Back wall (solid)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(spec.width, h, wallThick), wallMat);
    backWall.position.set(0, h / 2, backSign * (hd - wallThick / 2));
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    hg.add(backWall);

    // Left wall (solid)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, spec.depth), wallMat);
    leftWall.position.set(-hw + wallThick / 2, h / 2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    hg.add(leftWall);

    // Right wall (solid)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, spec.depth), wallMat);
    rightWall.position.set(hw - wallThick / 2, h / 2, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    hg.add(rightWall);

    // Front wall split around wide open doorway
    const sideSegW = (spec.width - doorWidth) / 2;
    const frontZ = frontSign * (hd - wallThick / 2);

    const fLeft = new THREE.Mesh(new THREE.BoxGeometry(sideSegW, h, wallThick), wallMat);
    fLeft.position.set(-hw + sideSegW / 2, h / 2, frontZ);
    fLeft.castShadow = true;
    fLeft.receiveShadow = true;
    hg.add(fLeft);

    const fRight = new THREE.Mesh(new THREE.BoxGeometry(sideSegW, h, wallThick), wallMat);
    fRight.position.set(hw - sideSegW / 2, h / 2, frontZ);
    fRight.castShadow = true;
    fRight.receiveShadow = true;
    hg.add(fRight);

    // Door frame lintel above doorway (player walks right under!)
    const lintelH = h - 3.0;
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(doorWidth + 0.1, Math.max(lintelH, 0.8), wallThick + 0.08),
      innerMat
    );
    lintel.position.set(0, 3.0 + Math.max(lintelH, 0.8) / 2, frontZ);
    hg.add(lintel);

    // Door trim jambs + welcoming step pad
    [-doorWidth / 2, doorWidth / 2].forEach((dx) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, wallThick + 0.14), darkWoodMat);
      jamb.position.set(dx, 1.55, frontZ);
      hg.add(jamb);
    });

    // Hinged Automatic Double Doors (swing inward/outward smoothly when player walks close!)
    const leafW = doorWidth / 2 - 0.04;
    const leafGeo = new THREE.BoxGeometry(leafW, 2.94, 0.12);
    const doorPanelMat = new THREE.MeshStandardMaterial({
      color: spec.isPlayerHome ? 0x6b3e24 : 0x573a27,
      roughness: 0.58,
    });
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0xf0b43c,
      roughness: 0.25,
      metalness: 0.85,
    });

    const leftPivot = new THREE.Group();
    leftPivot.position.set(-doorWidth / 2, 0.12, frontZ);
    const leftLeaf = new THREE.Mesh(leafGeo, doorPanelMat);
    leftLeaf.position.set(leafW / 2, 1.47, 0);
    leftLeaf.castShadow = true;
    leftPivot.add(leftLeaf);
    const leftHandle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.2), handleMat);
    leftHandle.position.set(leafW - 0.18, 1.32, 0);
    leftPivot.add(leftHandle);
    hg.add(leftPivot);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(doorWidth / 2, 0.12, frontZ);
    const rightLeaf = new THREE.Mesh(leafGeo, doorPanelMat);
    rightLeaf.position.set(-leafW / 2, 1.47, 0);
    rightLeaf.castShadow = true;
    rightPivot.add(rightLeaf);
    const rightHandle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.2), handleMat);
    rightHandle.position.set(-leafW + 0.18, 1.32, 0);
    rightPivot.add(rightHandle);
    hg.add(rightPivot);

    const stepPad = new THREE.Mesh(new THREE.BoxGeometry(doorWidth + 1.2, 0.16, 1.8), yardMat);
    stepPad.position.set(0, 0.04, frontSign * (hd + 0.9));
    stepPad.receiveShadow = true;
    hg.add(stepPad);

    // Front windows on left & right panels
    [-hw + sideSegW / 2, hw - sideSegW / 2].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.45, 0.14), windowGlassMat);
      win.position.set(wx, 2.35, frontSign * (hd + 0.02));
      hg.add(win);
    });

    // Signboard above doorway
    const signTex = makeHouseSign(
      spec.name.toUpperCase(),
      spec.subtitle,
      spec.isPlayerHome ? '#2a4f3c' : '#1b2632',
      spec.isPlayerHome ? '#f0b43c' : '#8ad1ff'
    );
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1.15, 0.16),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 })
    );
    sign.position.set(0, h + 0.55, frontSign * (hd + 0.18));
    sign.rotation.y = spec.doorDir === 'north' ? Math.PI : 0;
    hg.add(sign);

    // Interior furniture (low profile so player navigates cleanly around!)
    // Bed in back-left corner
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.7), darkWoodMat);
    bedFrame.position.set(-hw + 2.2, 0.35, backSign * (hd - 1.8));
    bedFrame.castShadow = true;
    hg.add(bedFrame);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 1.5), bedSheetMat);
    mattress.position.set(-hw + 2.2, 0.72, backSign * (hd - 1.8));
    hg.add(mattress);

    // Sofa on right wall
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 3.0), cushionMat);
    sofaBase.position.set(hw - 1.6, 0.4, 0.4 * backSign);
    sofaBase.castShadow = true;
    hg.add(sofaBase);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.95, 3.0), cushionMat);
    sofaBack.position.set(hw - 1.05, 0.7, 0.4 * backSign);
    hg.add(sofaBack);

    // Coffee table on center rug
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 1.1), darkWoodMat);
    tableTop.position.set(0, 0.62, 0.6 * backSign);
    hg.add(tableTop);
    const tableLeg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.5, 0.25), frameMat);
    tableLeg.position.set(0, 0.35, 0.6 * backSign);
    hg.add(tableLeg);

    // Warm interior glowing ceiling/corner lamp
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.4, 0.38, 12),
      new THREE.MeshStandardMaterial({
        color: 0xffe6ab,
        emissive: 0xffc660,
        emissiveIntensity: spec.isPlayerHome ? 1.1 : 0.75,
        roughness: 0.3,
      })
    );
    lampShade.position.set(hw - 1.5, 1.85, backSign * (hd - 1.4));
    hg.add(lampShade);
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.7, 8), frameMat);
    lampPole.position.set(hw - 1.5, 0.95, backSign * (hd - 1.4));
    hg.add(lampPole);

    // Removable/Hideable Roof Group (automatically hides when player walks inside!)
    const roofGroup = new THREE.Group();
    const roofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.9, 0.36, spec.depth + 0.9),
      roofMat
    );
    roofSlab.position.y = h + 0.18;
    roofSlab.castShadow = true;
    roofGroup.add(roofSlab);

    const roofPitch = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(spec.width, spec.depth) * 0.72, 2.8, 4),
      roofMat
    );
    roofPitch.rotation.y = Math.PI / 4;
    roofPitch.scale.set(1.06, 1.0, spec.depth / spec.width);
    roofPitch.position.y = h + 1.72;
    roofPitch.castShadow = true;
    roofGroup.add(roofPitch);
    hg.add(roofGroup);

    group.add(hg);

    // Hollow 4-wall physics colliders leaving the front doorway OPEN!
    const minX = spec.x - hw;
    const maxX = spec.x + hw;
    const minZ = spec.z - hd;
    const maxZ = spec.z + hd;

    // Back wall collider
    const backMinZ = spec.doorDir === 'north' ? maxZ - wallThick : minZ;
    const backMaxZ = spec.doorDir === 'north' ? maxZ : minZ + wallThick;
    colliders.push({ minX, maxX, minZ: backMinZ, maxZ: backMaxZ, height: h });

    // Left & Right wall colliders
    colliders.push({ minX, maxX: minX + wallThick, minZ, maxZ, height: h });
    colliders.push({ minX: maxX - wallThick, maxX, minZ, maxZ, height: h });

    // Front wall left & right segments (leaving center doorWidth OPEN!)
    const frontMinZ = spec.doorDir === 'north' ? minZ : maxZ - wallThick;
    const frontMaxZ = spec.doorDir === 'north' ? minZ + wallThick : maxZ;
    colliders.push({
      minX,
      maxX: spec.x - doorWidth / 2,
      minZ: frontMinZ,
      maxZ: frontMaxZ,
      height: h,
    });
    colliders.push({
      minX: spec.x + doorWidth / 2,
      maxX,
      minZ: frontMinZ,
      maxZ: frontMaxZ,
      height: h,
    });

    houses.push({
      id: spec.id,
      name: spec.name,
      centerX: spec.x,
      centerZ: spec.z,
      width: spec.width,
      depth: spec.depth,
      doorDir: spec.doorDir,
      isPlayerHome: spec.isPlayerHome,
      roofGroup,
      door: {
        doorWorldPos: new THREE.Vector3(spec.x, 0.2, spec.z + frontZ),
        leftPivot,
        rightPivot,
        openAmount: 0,
        openAngle: Math.PI * 0.52,
        hingeAxis: 'y',
        invertSwing: spec.doorDir === 'south',
      },
      insideBounds: {
        minX: minX + 0.35,
        maxX: maxX - 0.35,
        minZ: minZ + 0.35,
        maxZ: maxZ - 0.35,
      },
      interiorNpcSpawn: new THREE.Vector3(
        spec.x + 1.4,
        0.18,
        spec.z + backSign * 1.8
      ),
    });
  }

  const dispose = () => {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };

  return { group, houses, colliders, dispose };
}
