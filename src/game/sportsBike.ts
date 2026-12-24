import * as THREE from 'three';

export interface SportsBikeRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  paintMat: THREE.MeshPhysicalMaterial;
  frontFork: THREE.Group;
  wheelSpinners: THREE.Mesh[];
  riderGroup: THREE.Group;
  dispose: () => void;
}

export function createSportsBikeRig(contactShadowTex: THREE.CanvasTexture): SportsBikeRig {
  const root = new THREE.Group();
  root.name = 'SportsBike';

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.2,
    metalness: 0.55,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1d232b, roughness: 0.45, metalness: 0.7 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x171a1e, roughness: 0.92 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd9e0e6, roughness: 0.18, metalness: 0.92 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.85 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b2d3b,
    roughness: 0.08,
    metalness: 0.4,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff6d8,
    emissive: 0xffe09c,
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff2b20,
    emissive: 0xd61e16,
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });

  // Wheels
  const wheelGeo = new THREE.TorusGeometry(0.36, 0.11, 10, 22);
  wheelGeo.rotateY(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelSpinners: THREE.Mesh[] = [];

  // Rear wheel
  const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
  rearWheel.position.set(0, 0.44, -0.84);
  rearWheel.castShadow = true;
  const rearRim = new THREE.Mesh(rimGeo, chromeMat);
  rearWheel.add(rearRim);
  bodyGroup.add(rearWheel);
  wheelSpinners.push(rearWheel);

  // Front steering fork + front wheel + handlebar
  const frontFork = new THREE.Group();
  frontFork.position.set(0, 0.72, 0.68);
  bodyGroup.add(frontFork);

  const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
  frontWheel.position.set(0, -0.28, 0.22);
  frontWheel.castShadow = true;
  const frontRim = new THREE.Mesh(rimGeo, chromeMat);
  frontWheel.add(frontRim);
  frontFork.add(frontWheel);
  wheelSpinners.push(frontWheel);

  // Fork struts
  [-0.14, 0.14].forEach((fx) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.78, 8), chromeMat);
    strut.position.set(fx, 0.04, 0.08);
    strut.rotation.x = -0.35;
    frontFork.add(strut);
  });

  // Handlebar
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 8), frameMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.36, -0.04);
  frontFork.add(bar);

  // Chassis & sculpted superbike fairing
  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.92), frameMat);
  engineBlock.position.set(0, 0.56, -0.04);
  engineBlock.castShadow = true;
  bodyGroup.add(engineBlock);

  const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.68), paintMat);
  fuelTank.position.set(0, 0.94, 0.12);
  fuelTank.rotation.x = -0.14;
  fuelTank.castShadow = true;
  bodyGroup.add(fuelTank);

  const frontFairing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.62), paintMat);
  frontFairing.position.set(0, 0.88, 0.62);
  frontFairing.rotation.x = 0.25;
  frontFairing.castShadow = true;
  bodyGroup.add(frontFairing);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.4), glassMat);
  windshield.position.set(0, 1.14, 0.66);
  windshield.rotation.x = 0.65;
  bodyGroup.add(windshield);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.62), seatMat);
  seat.position.set(0, 0.82, -0.4);
  bodyGroup.add(seat);

  const tailCowling = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.6), paintMat);
  tailCowling.position.set(0, 0.92, -0.78);
  tailCowling.rotation.x = -0.26;
  tailCowling.castShadow = true;
  bodyGroup.add(tailCowling);

  // Twin side exhaust pipes
  [-0.22, 0.22].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.72, 10), chromeMat);
    pipe.rotation.x = Math.PI / 2 - 0.18;
    pipe.position.set(ex, 0.56, -0.58);
    bodyGroup.add(pipe);
  });

  // Headlight & tail light
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.08), headlightMat);
  hl.position.set(0, 0.86, 0.93);
  bodyGroup.add(hl);

  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.06), tailMat);
  tl.position.set(0, 0.96, -1.07);
  bodyGroup.add(tl);

  // Leaning rider avatar visible when riding the bike
  const riderGroup = new THREE.Group();
  riderGroup.visible = false;
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x202b38, roughness: 0.65 });
  const helmetMat = new THREE.MeshPhysicalMaterial({ color: 0xf0b43c, roughness: 0.2, clearcoat: 1 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x101820, roughness: 0.1, metalness: 0.8 });

  const rTorso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), jacketMat);
  rTorso.position.set(0, 1.24, -0.14);
  rTorso.rotation.x = 0.42;
  rTorso.castShadow = true;
  riderGroup.add(rTorso);

  const rHelmet = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), helmetMat);
  rHelmet.position.set(0, 1.62, 0.08);
  rHelmet.castShadow = true;
  riderGroup.add(rHelmet);

  const rVisor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.12), visorMat);
  rVisor.position.set(0, 1.62, 0.24);
  riderGroup.add(rVisor);

  [-0.22, 0.22].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.18), frameMat);
    leg.position.set(lx, 0.72, -0.22);
    leg.rotation.x = -0.35;
    riderGroup.add(leg);
  });
  bodyGroup.add(riderGroup);

  // Contact shadow
  const shadowGeo = new THREE.PlaneGeometry(1.5, 3.0);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMesh = new THREE.Mesh(
    shadowGeo,
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  shadowMesh.position.y = 0.04;
  root.add(shadowMesh);

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };

  return { root, bodyGroup, paintMat, frontFork, wheelSpinners, riderGroup, dispose };
}
