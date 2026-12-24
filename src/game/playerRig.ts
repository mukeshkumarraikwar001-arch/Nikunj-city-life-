import * as THREE from 'three';

export interface PlayerRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  shadowMesh: THREE.Mesh;
  updateAnimation: (
    dt: number,
    elapsed: number,
    horizontalSpeed: number,
    walkSpeedMeters: number,
    sprintSpeedMeters: number,
    isGrounded: boolean,
    verticalVelocity: number,
    turnRate: number,
    playerY: number,
    isDancing?: boolean
  ) => { footstepTriggered: boolean };
  muzzleAnchor: THREE.Object3D;
  triggerRecoil: () => void;
  setOutfit: (jacketHex: number, pantsHex: number, trimHex: number) => void;
  setHitFlash: (amount: number) => void;
  dispose: () => void;
}

export function createPlayerRig(contactShadowTex: THREE.CanvasTexture): PlayerRig {
  const root = new THREE.Group();
  root.name = 'ACityPlayer';

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.92; // hip height pivot
  root.add(bodyPivot);

  // Materials with crisp roughness/metalness contrast between adjacent parts
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x1e5c6b, // deep petrol teal jacket
    roughness: 0.72,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf0b43c, // warm amber accent stripe & cuffs
    roughness: 0.45,
    metalness: 0.25,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xf2eee6,
    roughness: 0.85,
    metalness: 0.0,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x262c34,
    roughness: 0.84,
    metalness: 0.02,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xe6e2da,
    roughness: 0.58,
    metalness: 0.05,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xb84632,
    roughness: 0.75,
    metalness: 0.0,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd9a986,
    roughness: 0.62,
    metalness: 0.0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x2b231e,
    roughness: 0.82,
    metalness: 0.02,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x18222d,
    roughness: 0.12,
    metalness: 0.85,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const packMat = new THREE.MeshStandardMaterial({
    color: 0xb55336, // terracotta commuter backpack
    roughness: 0.78,
    metalness: 0.05,
  });
  const metalBuckleMat = new THREE.MeshStandardMaterial({
    color: 0xc9d0d6,
    roughness: 0.28,
    metalness: 0.9,
  });

  // 1. Pelvis / Belt
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.26), pantsMat);
  pelvis.position.y = -0.02;
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  bodyPivot.add(pelvis);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.055, 0.28), hairMat);
  belt.position.y = 0.05;
  belt.castShadow = true;
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), metalBuckleMat);
  buckle.position.set(0, 0.05, 0.145);
  bodyPivot.add(buckle);

  // 2. Torso (jacket + inner tee + chest stripe + collar)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.29), jacketMat);
  torso.position.y = 0.34;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  const innerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.305), shirtMat);
  innerShirt.position.set(0, 0.36, 0.005);
  bodyPivot.add(innerShirt);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.075, 0.302), trimMat);
  chestStripe.position.set(0, 0.42, 0);
  bodyPivot.add(chestStripe);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 12), jacketMat);
  collar.position.y = 0.64;
  collar.castShadow = true;
  bodyPivot.add(collar);

  // 3. Commuter Backpack
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.18), packMat);
  backpack.position.set(0, 0.36, -0.22);
  backpack.castShadow = true;
  backpack.receiveShadow = true;
  bodyPivot.add(backpack);

  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.07), packMat);
  packPocket.position.set(0, 0.25, -0.32);
  packPocket.castShadow = true;
  bodyPivot.add(packPocket);

  const packTrim = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.04, 0.19), trimMat);
  packTrim.position.set(0, 0.48, -0.22);
  bodyPivot.add(packTrim);

  // 4. Head Group (neck, head, cap, brim, visor sunglasses)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.68, 0);
  bodyPivot.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 10), skinMat);
  neck.position.y = 0.04;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.28), skinMat);
  head.position.y = 0.22;
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.14, 0.31), hairMat);
  capCrown.position.y = 0.35;
  capCrown.castShadow = true;
  headGroup.add(capCrown);

  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.035, 0.18), trimMat);
  capBrim.position.set(0, 0.31, 0.19);
  capBrim.castShadow = true;
  headGroup.add(capBrim);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.075, 0.045), visorMat);
  visor.position.set(0, 0.23, 0.142);
  headGroup.add(visor);

  // 5. Arms (pivot at shoulder)
  function createArm(side: -1 | 1): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.31, 0.56, 0);

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.14), jacketMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    pivot.add(upperArm);

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.15), trimMat);
    cuff.position.y = -0.29;
    pivot.add(cuff);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.12), skinMat);
    forearm.position.y = -0.41;
    forearm.castShadow = true;
    pivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.11), skinMat);
    hand.position.y = -0.56;
    pivot.add(hand);

    return pivot;
  }

  const leftArmPivot = createArm(-1);
  const rightArmPivot = createArm(1);
  bodyPivot.add(leftArmPivot);
  bodyPivot.add(rightArmPivot);

  // Equipped Tactical Arcade Blaster / Gun in Right Hand
  const gunGroup = new THREE.Group();
  gunGroup.position.set(0, -0.56, 0.14);
  const gunBodyMat = new THREE.MeshStandardMaterial({
    color: 0x242c36,
    roughness: 0.36,
    metalness: 0.78,
  });
  const gunAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf0b43c,
    roughness: 0.32,
    metalness: 0.55,
  });
  const gunGrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.09), gunBodyMat);
  gunGrip.position.set(0, -0.06, -0.04);
  gunGrip.rotation.x = 0.24;
  gunGroup.add(gunGrip);

  const gunReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.44), gunBodyMat);
  gunReceiver.position.set(0, 0.04, 0.12);
  gunReceiver.castShadow = true;
  gunGroup.add(gunReceiver);

  const gunRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.28), gunAccentMat);
  gunRail.position.set(0, 0.12, 0.12);
  gunGroup.add(gunRail);

  const gunBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, 0.24, 10),
    gunBodyMat
  );
  gunBarrel.rotation.x = Math.PI / 2;
  gunBarrel.position.set(0, 0.05, 0.42);
  gunGroup.add(gunBarrel);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0 })
  );
  muzzleFlash.position.set(0, 0.05, 0.58);
  gunGroup.add(muzzleFlash);

  const muzzleAnchor = new THREE.Object3D();
  muzzleAnchor.position.set(0, 0.05, 0.58);
  gunGroup.add(muzzleAnchor);

  rightArmPivot.add(gunGroup);

  let recoilAmt = 0;

  // 6. Legs (pivot at hip)
  function createLeg(side: -1 | 1): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.13, -0.05, 0);

    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.17), pantsMat);
    leg.position.y = -0.34;
    leg.castShadow = true;
    leg.receiveShadow = true;
    pivot.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.28), shoeMat);
    shoe.position.set(0, -0.75, 0.045);
    shoe.castShadow = true;
    pivot.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.178, 0.045, 0.29), soleMat);
    sole.position.set(0, -0.84, 0.045);
    pivot.add(sole);

    return pivot;
  }

  const leftLegPivot = createLeg(-1);
  const rightLegPivot = createLeg(1);
  bodyPivot.add(leftLegPivot);
  bodyPivot.add(rightLegPivot);

  // Ground contact shadow plane (offset Y slightly above road/sidewalk)
  const shadowGeo = new THREE.PlaneGeometry(1.45, 1.45);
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

  let stridePhase = 0;
  let lastHalfCycle = 0;
  let squash = 1;
  let wasGrounded = true;

  const updateAnimation: PlayerRig['updateAnimation'] = (
    dt,
    elapsed,
    horizontalSpeed,
    walkSpeedMeters,
    sprintSpeedMeters,
    isGrounded,
    verticalVelocity,
    turnRate,
    playerY,
    isDancing = false
  ) => {
    let footstepTriggered = false;

    const speedRatio = Math.min(horizontalSpeed / Math.max(walkSpeedMeters, 0.5), 2.2);
    const sprintBlend = THREE.MathUtils.clamp(
      (horizontalSpeed - walkSpeedMeters * 0.9) /
        Math.max(sprintSpeedMeters - walkSpeedMeters * 0.9, 0.8),
      0,
      1
    );

    if (isGrounded && !wasGrounded) {
      squash = 0.84; // landing compression
    }
    wasGrounded = isGrounded;
    squash = THREE.MathUtils.damp(squash, 1, 14, dt);

    // Keep contact shadow anchored on the ground below the jumping player
    shadowMesh.position.y = -playerY + 0.045;
    const airScale = THREE.MathUtils.clamp(1 - playerY * 0.14, 0.45, 1);
    shadowMesh.scale.setScalar(airScale);
    shadowMat.opacity = 0.72 * airScale;

    if (isGrounded && horizontalSpeed > 0.35) {
      const freq = 6.2 + sprintBlend * 3.8 + Math.min(speedRatio, 1.2) * 2.2;
      stridePhase += dt * freq;

      const halfCycle = Math.floor(stridePhase / Math.PI);
      if (halfCycle !== lastHalfCycle) {
        lastHalfCycle = halfCycle;
        footstepTriggered = true;
      }

      const swing = Math.sin(stridePhase) * (0.58 + sprintBlend * 0.42);
      const bob = Math.abs(Math.cos(stridePhase)) * (0.045 + sprintBlend * 0.045);

      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;
      leftArmPivot.rotation.x = -swing * 1.05;
      rightArmPivot.rotation.x = swing * 1.05;

      bodyPivot.position.y = 0.92 + bob;
      bodyPivot.rotation.x = THREE.MathUtils.damp(
        bodyPivot.rotation.x,
        0.06 + sprintBlend * 0.18,
        12,
        dt
      );
      bodyPivot.rotation.z = THREE.MathUtils.damp(
        bodyPivot.rotation.z,
        THREE.MathUtils.clamp(-turnRate * 0.055, -0.18, 0.18),
        10,
        dt
      );
      headGroup.rotation.x = -bodyPivot.rotation.x * 0.6;
    } else if (!isGrounded) {
      const jumpPose = THREE.MathUtils.clamp(verticalVelocity * 0.08, -0.5, 0.6);
      leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0.45, 10, dt);
      rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, -0.35, 10, dt);
      leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -0.75 - jumpPose * 0.4, 10, dt);
      rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, -0.55 - jumpPose * 0.4, 10, dt);
      bodyPivot.rotation.x = THREE.MathUtils.damp(bodyPivot.rotation.x, 0.08, 8, dt);
      bodyPivot.rotation.z = THREE.MathUtils.damp(bodyPivot.rotation.z, 0, 8, dt);
      bodyPivot.position.y = 0.94;
      headGroup.rotation.x = -0.05;
    } else if (isDancing) {
      // Rhythmic energetic dance groove!
      const beat = elapsed * 8.5;
      bodyPivot.position.y = 0.92 + Math.abs(Math.sin(beat)) * 0.14;
      bodyPivot.rotation.z = Math.sin(beat * 0.5) * 0.16;
      bodyPivot.rotation.x = Math.cos(beat) * 0.08;
      leftArmPivot.rotation.x = -2.1 + Math.sin(beat) * 0.65;
      rightArmPivot.rotation.x = -2.1 - Math.sin(beat) * 0.65;
      leftArmPivot.rotation.z = -0.35 + Math.cos(beat * 0.5) * 0.25;
      rightArmPivot.rotation.z = 0.35 + Math.cos(beat * 0.5) * 0.25;
      leftLegPivot.rotation.x = Math.sin(beat) * 0.38;
      rightLegPivot.rotation.x = -Math.sin(beat) * 0.38;
      headGroup.rotation.y = Math.sin(beat * 0.5) * 0.26;
      headGroup.rotation.x = Math.sin(beat) * 0.12;
    } else {
      // Calm idle breathing
      leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0, 10, dt);
      rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, 0, 10, dt);
      leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, Math.sin(elapsed * 1.8) * 0.04, 10, dt);
      leftArmPivot.rotation.z = THREE.MathUtils.damp(leftArmPivot.rotation.z, 0, 10, dt);
      rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, -Math.sin(elapsed * 1.8) * 0.04, 10, dt);
      rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0, 10, dt);
      bodyPivot.position.y = 0.92 + Math.sin(elapsed * 2.2) * 0.015;
      bodyPivot.rotation.x = THREE.MathUtils.damp(bodyPivot.rotation.x, 0, 10, dt);
      bodyPivot.rotation.z = THREE.MathUtils.damp(bodyPivot.rotation.z, 0, 10, dt);
      headGroup.rotation.x = Math.sin(elapsed * 1.1) * 0.02;
      headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, 0, 8, dt);
    }

    if (recoilAmt > 0.01) {
      rightArmPivot.rotation.x = THREE.MathUtils.damp(
        rightArmPivot.rotation.x,
        -1.35 - recoilAmt * 0.25,
        24,
        dt
      );
      recoilAmt = Math.max(0, recoilAmt - dt * 5.2);
      const fm = muzzleFlash.material as THREE.MeshBasicMaterial;
      fm.opacity = recoilAmt > 0.65 ? (recoilAmt - 0.65) * 2.8 : 0;
    } else {
      const fm = muzzleFlash.material as THREE.MeshBasicMaterial;
      fm.opacity = 0;
    }

    const invSq = 1 / Math.sqrt(squash);
    bodyPivot.scale.set(invSq, squash, invSq);

    return { footstepTriggered };
  };

  const triggerRecoil = () => {
    recoilAmt = 1.0;
  };

  const setOutfit = (jacketHex: number, pantsHex: number, trimHex: number) => {
    jacketMat.color.setHex(jacketHex);
    pantsMat.color.setHex(pantsHex);
    trimMat.color.setHex(trimHex);
  };

  const setHitFlash = (amount: number) => {
    jacketMat.emissive.setHex(0xb83824);
    jacketMat.emissiveIntensity = amount * 0.85;
  };

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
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
    bodyPivot,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    shadowMesh,
    muzzleAnchor,
    triggerRecoil,
    setOutfit,
    updateAnimation,
    setHitFlash,
    dispose,
  };
}
