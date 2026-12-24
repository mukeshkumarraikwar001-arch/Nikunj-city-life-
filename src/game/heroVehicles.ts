import * as THREE from 'three';

export interface SportsCarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  frontSteerPivots: THREE.Group[];
  wheelSpinners: THREE.Mesh[];
  brakeLightMats: THREE.MeshStandardMaterial[];
  lacquerMat: THREE.MeshPhysicalMaterial;
  shadowMesh: THREE.Mesh;
  dispose: () => void;
}

export interface AirplaneRig {
  root: THREE.Group;
  airframe: THREE.Group;
  propellerHub: THREE.Group;
  blurDiscMat: THREE.MeshBasicMaterial;
  shadowMesh: THREE.Mesh;
  shadowMat: THREE.MeshBasicMaterial;
  leftTipWorld: THREE.Object3D;
  rightTipWorld: THREE.Object3D;
  dispose: () => void;
}

export function createSportsCarRig(
  contactShadowTex: THREE.CanvasTexture
): SportsCarRig {
  const root = new THREE.Group();
  root.name = 'HeroSportsCar';

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const lacquerMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9382d, // deep crimson metallic lacquer
    roughness: 0.22,
    metalness: 0.55,
    clearcoat: 1.0,
    clearcoatRoughness: 0.09,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x20252c,
    roughness: 0.55,
    metalness: 0.35,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe6,
    roughness: 0.32,
    metalness: 0.15,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x162634,
    roughness: 0.06,
    metalness: 0.85,
    clearcoat: 1.0,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee4,
    roughness: 0.18,
    metalness: 0.94,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1b1f24,
    roughness: 0.9,
    metalness: 0.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff5dc,
    emissive: 0xffe6b0,
    emissiveIntensity: 1.1,
    roughness: 0.15,
  });
  const brakeLightMats: THREE.MeshStandardMaterial[] = [];

  // Low-slung main chassis (+Z forward)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.56, 4.48), lacquerMat);
  chassis.position.set(0, 0.62, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyGroup.add(chassis);

  // Tapered front nose wedge
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.36, 0.86), lacquerMat);
  nose.position.set(0, 0.52, 2.04);
  nose.rotation.x = 0.18;
  nose.castShadow = true;
  bodyGroup.add(nose);

  // Front splitter & rear diffuser
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.1, 0.45), carbonMat);
  splitter.position.set(0, 0.34, 2.34);
  bodyGroup.add(splitter);

  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.22, 0.28), carbonMat);
  diffuser.position.set(0, 0.38, -2.2);
  bodyGroup.add(diffuser);

  // Dual center racing stripes
  [-0.22, 0.22].forEach((ox) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 4.25), stripeMat);
    stripe.position.set(ox, 0.905, 0.06);
    bodyGroup.add(stripe);
  });

  // Side skirts
  [-1.06, 1.06].forEach((ox) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 2.6), carbonMat);
    skirt.position.set(ox, 0.38, 0);
    bodyGroup.add(skirt);
  });

  // Sculpted cockpit cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.56, 2.08), lacquerMat);
  cabin.position.set(0, 1.15, -0.2);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  const glassWrap = new THREE.Mesh(new THREE.BoxGeometry(1.79, 0.42, 1.72), glassMat);
  glassWrap.position.set(0, 1.12, -0.18);
  bodyGroup.add(glassWrap);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.48, 0.14), glassMat);
  windshield.position.set(0, 1.08, 0.84);
  windshield.rotation.x = -0.52;
  bodyGroup.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.46, 0.14), glassMat);
  rearGlass.position.set(0, 1.08, -1.24);
  rearGlass.rotation.x = 0.58;
  bodyGroup.add(rearGlass);

  // Rear aerodynamic spoiler wing + struts
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 0.44), carbonMat);
  wingBlade.position.set(0, 1.24, -2.06);
  wingBlade.rotation.x = 0.14;
  wingBlade.castShadow = true;
  bodyGroup.add(wingBlade);

  [-0.64, 0.64].forEach((ox) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.22), carbonMat);
    strut.position.set(ox, 1.05, -2.04);
    bodyGroup.add(strut);
  });

  // Headlights & Taillights
  [-0.72, 0.72].forEach((ox) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.12), headlightMat);
    hl.position.set(ox, 0.66, 2.32);
    bodyGroup.add(hl);

    const tailMat = new THREE.MeshStandardMaterial({
      color: 0xd9352a,
      emissive: 0xa81812,
      emissiveIntensity: 0.75,
      roughness: 0.22,
    });
    brakeLightMats.push(tailMat);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.13, 0.1), tailMat);
    tl.position.set(ox, 0.72, -2.24);
    bodyGroup.add(tl);

    // Twin chrome exhausts
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 12), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ox * 0.6, 0.36, -2.3);
    bodyGroup.add(pipe);
  });

  // Wheels (front pair has steering pivots)
  const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 18);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.35, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const frontSteerPivots: THREE.Group[] = [];
  const wheelSpinners: THREE.Mesh[] = [];

  const wheelDefs: Array<{ x: number; z: number; front: boolean }> = [
    { x: -1.04, z: 1.38, front: true },
    { x: 1.04, z: 1.38, front: true },
    { x: -1.04, z: -1.36, front: false },
    { x: 1.04, z: -1.36, front: false },
  ];

  wheelDefs.forEach(({ x, z, front }) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(x, 0.42, z);
    root.add(steerPivot);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    steerPivot.add(tire);

    const rim = new THREE.Mesh(rimGeo, chromeMat);
    tire.add(rim);

    wheelSpinners.push(tire);
    if (front) frontSteerPivots.push(steerPivot);
  });

  // Soft ground contact shadow
  const shadowGeo = new THREE.PlaneGeometry(3.4, 5.8);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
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

  return {
    root,
    bodyGroup,
    frontSteerPivots,
    wheelSpinners,
    brakeLightMats,
    lacquerMat,
    shadowMesh,
    dispose,
  };
}

export function createAirplaneRig(
  contactShadowTex: THREE.CanvasTexture,
  colorVariant: 'hero' | 'ambient' = 'hero'
): AirplaneRig {
  const root = new THREE.Group();
  root.name = colorVariant === 'hero' ? 'HeroAirplane' : 'AmbientAirplane';

  const airframe = new THREE.Group();
  root.add(airframe);

  const creamMat = new THREE.MeshPhysicalMaterial({
    color: colorVariant === 'hero' ? 0xf3eee4 : 0xeef2f6,
    roughness: 0.28,
    metalness: 0.18,
    clearcoat: 0.7,
    clearcoatRoughness: 0.16,
  });
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: colorVariant === 'hero' ? 0x1e5c6b : 0x3b6078,
    roughness: 0.34,
    metalness: 0.28,
    clearcoat: 0.65,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: colorVariant === 'hero' ? 0xf0b43c : 0xc9523a,
    roughness: 0.36,
    metalness: 0.32,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c3144,
    roughness: 0.08,
    metalness: 0.8,
    clearcoat: 1.0,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x2c343d,
    roughness: 0.42,
    metalness: 0.82,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1d2126,
    roughness: 0.9,
  });

  // Tapered Fuselage (+Z forward)
  const fuselageMain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.56, 3.8, 16),
    creamMat
  );
  fuselageMain.rotation.x = Math.PI / 2;
  fuselageMain.position.set(0, 1.35, 0.1);
  fuselageMain.castShadow = true;
  fuselageMain.receiveShadow = true;
  airframe.add(fuselageMain);

  const tailBoom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.22, 2.75, 16),
    creamMat
  );
  tailBoom.rotation.x = Math.PI / 2;
  tailBoom.position.set(0, 1.38, -2.95);
  tailBoom.castShadow = true;
  airframe.add(tailBoom);

  // Racing side accent stripe
  const fuseStripe = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.12, 5.2), accentMat);
  fuseStripe.position.set(0, 1.32, -0.5);
  airframe.add(fuseStripe);

  // Engine nose cowling
  const cowling = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.62, 0.95, 16),
    wingMat
  );
  cowling.rotation.x = Math.PI / 2;
  cowling.position.set(0, 1.35, 2.42);
  cowling.castShadow = true;
  airframe.add(cowling);

  // Main Swept Wings
  const wing = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 1.72), wingMat);
  wing.position.set(0, 1.56, 0.45);
  wing.castShadow = true;
  wing.receiveShadow = true;
  airframe.add(wing);

  // Wing stripe inlays
  [-3.2, 3.2].forEach((ox) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.2, 1.75), accentMat);
    band.position.set(ox, 1.56, 0.45);
    airframe.add(band);
  });

  // Navigation wingtip lights (red port, green starboard)
  const portLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff463a })
  );
  portLight.position.set(-4.85, 1.56, 0.65);
  airframe.add(portLight);

  const stbdLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x3be07e })
  );
  stbdLight.position.set(4.85, 1.56, 0.65);
  airframe.add(stbdLight);

  // Wingtip contrail anchors
  const leftTipWorld = new THREE.Object3D();
  leftTipWorld.position.set(-4.8, 1.56, -0.35);
  airframe.add(leftTipWorld);

  const rightTipWorld = new THREE.Object3D();
  rightTipWorld.position.set(4.8, 1.56, -0.35);
  airframe.add(rightTipWorld);

  // Glass cockpit canopy
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.66, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    glassMat
  );
  canopy.scale.set(0.88, 0.85, 1.85);
  canopy.position.set(0, 1.72, 0.25);
  airframe.add(canopy);

  // Tail Horizontal & Vertical Stabilizers
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.12, 1.02), wingMat);
  hStab.position.set(0, 1.48, -3.95);
  hStab.castShadow = true;
  airframe.add(hStab);

  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 1.18), accentMat);
  vFin.position.set(0, 2.22, -3.95);
  vFin.rotation.x = -0.18;
  vFin.castShadow = true;
  airframe.add(vFin);

  // Fixed Tricycle Landing Gear
  const gearCoords: [number, number][] = [
    [-1.18, 0.8],
    [1.18, 0.8],
    [0, 2.15],
  ];
  const gearTireGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14);
  gearTireGeo.rotateZ(Math.PI / 2);

  gearCoords.forEach(([gx, gz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.05, 8), metalMat);
    strut.position.set(gx, 0.72, gz);
    if (gx !== 0) strut.rotation.z = gx > 0 ? 0.22 : -0.22;
    airframe.add(strut);

    const tire = new THREE.Mesh(gearTireGeo, tireMat);
    tire.position.set(gx * 1.08, 0.28, gz);
    tire.castShadow = true;
    airframe.add(tire);
  });

  // Spinning Propeller Hub + 3 Blades + Blur Disc
  const propellerHub = new THREE.Group();
  propellerHub.position.set(0, 1.35, 3.0);
  airframe.add(propellerHub);

  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 16), accentMat);
  spinner.rotation.x = Math.PI / 2;
  spinner.position.z = 0.2;
  propellerHub.add(spinner);

  for (let i = 0; i < 3; i++) {
    const bladePivot = new THREE.Group();
    bladePivot.rotation.z = (i * Math.PI * 2) / 3;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.28, 0.05), metalMat);
    blade.position.y = 0.68;
    bladePivot.add(blade);
    propellerHub.add(bladePivot);
  }

  const blurDiscMat = new THREE.MeshBasicMaterial({
    color: 0xe6ecf2,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const blurDisc = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), blurDiscMat);
  blurDisc.position.z = 0.02;
  propellerHub.add(blurDisc);

  // Dynamic altitude contact shadow
  const shadowGeo = new THREE.PlaneGeometry(9.2, 7.6);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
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

  return {
    root,
    airframe,
    propellerHub,
    blurDiscMat,
    shadowMesh,
    shadowMat,
    leftTipWorld,
    rightTipWorld,
    dispose,
  };
}
