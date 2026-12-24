import * as THREE from 'three';

export interface HelicopterRig {
  root: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  shadowMesh: THREE.Mesh;
  dispose: () => void;
}

export function createHelicopterRig(contactShadowTex: THREE.CanvasTexture): HelicopterRig {
  const root = new THREE.Group();
  root.name = 'SkyHelicopter';

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1d4e89, roughness: 0.28, metalness: 0.45 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xf4b41a, roughness: 0.35, metalness: 0.4 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1f252d, roughness: 0.65, metalness: 0.65 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7ac5f0,
    roughness: 0.08,
    metalness: 0.45,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
  });

  // Fuselage pod
  const pod = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.55, 4.2), bodyMat);
  pod.position.set(0, 1.55, 0);
  pod.castShadow = true;
  root.add(pod);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.05, 1.85), glassMat);
  canopy.position.set(0, 1.72, 1.45);
  root.add(canopy);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.26, 4.22), accentMat);
  stripe.position.set(0, 1.25, 0);
  root.add(stripe);

  // Tail boom & vertical fin
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 4.8), bodyMat);
  boom.position.set(0, 1.75, -4.1);
  boom.castShadow = true;
  root.add(boom);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.65, 1.1), accentMat);
  fin.position.set(0, 2.25, -6.2);
  root.add(fin);

  // Landing skids
  [-0.95, 0.95].forEach((sx) => {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 8), darkMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.12, 0.1);
    root.add(skid);
    [-1.0, 1.1].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.12), darkMat);
      strut.position.set(sx * 0.85, 0.58, sz);
      root.add(strut);
    });
  });

  // Main spinning rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.62, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.6, 8), darkMat);
  mast.position.y = -0.15;
  mainRotor.add(mast);
  const bladeA = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.06, 0.36), darkMat);
  const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 9.2), darkMat);
  mainRotor.add(bladeA, bladeB);
  root.add(mainRotor);

  // Tail rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.3, 2.25, -6.25);
  const tbA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.18), accentMat);
  const tbB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 1.6), accentMat);
  tailRotor.add(tbA, tbB);
  root.add(tailRotor);

  // Contact shadow
  const shadowGeo = new THREE.PlaneGeometry(5.5, 6.5);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMesh = new THREE.Mesh(
    shadowGeo,
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, opacity: 0.55, depthWrite: false })
  );
  shadowMesh.position.y = 0.05;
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

  return { root, mainRotor, tailRotor, bodyMat, shadowMesh, dispose };
}
