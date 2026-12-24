import * as THREE from 'three';
import { createAirplaneRig, createSportsCarRig, type AirplaneRig, type SportsCarRig } from './heroVehicles';
import type { RemotePlayerState } from './multiplayer';
import type { ActiveVehicle } from './types';

export interface RemoteAvatar {
  id: string;
  name: string;
  color: string;
  root: THREE.Group;
  personGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  carRig: SportsCarRig;
  planeRig: AirplaneRig;
  labelSprite: THREE.Sprite;
  targetPos: THREE.Vector3;
  targetYaw: number;
  vehicle: ActiveVehicle;
  speed: number;
  airborne: boolean;
  hp: number;
  dispose: () => void;
}

function makeNameSprite(name: string, accentHex: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(15, 23, 32, 0.85)';
  ctx.beginPath();
  ctx.roundRect(16, 10, 224, 44, 12);
  ctx.fill();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 14), 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.8, 0.7, 1);
  sprite.position.set(0, 2.55, 0);
  sprite.renderOrder = 10;
  return sprite;
}

export function createRemoteAvatar(
  state: RemotePlayerState,
  contactShadowTex: THREE.CanvasTexture
): RemoteAvatar {
  const root = new THREE.Group();
  root.position.set(state.x, state.y, state.z);

  const personGroup = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(state.color),
    roughness: 0.65,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x222a34, roughness: 0.82 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a782, roughness: 0.62 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.28), shirtMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  personGroup.add(torso);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), skinMat);
  head.position.y = 1.62;
  head.castShadow = true;
  personGroup.add(head);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.36), shirtMat);
  cap.position.set(0, 1.82, 0.02);
  personGroup.add(cap);

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.74, 0.18), pantsMat);
  leftLeg.position.set(-0.13, 0.42, 0);
  personGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.74, 0.18), pantsMat);
  rightLeg.position.set(0.13, 0.42, 0);
  personGroup.add(rightLeg);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.13), shirtMat);
  leftArm.position.set(-0.34, 1.08, 0);
  personGroup.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.13), shirtMat);
  rightArm.position.set(0.34, 1.08, 0);
  personGroup.add(rightArm);

  root.add(personGroup);

  const carRig = createSportsCarRig(contactShadowTex);
  carRig.root.visible = false;
  root.add(carRig.root);

  const planeRig = createAirplaneRig(contactShadowTex, 'ambient');
  planeRig.root.visible = false;
  root.add(planeRig.root);

  const labelSprite = makeNameSprite(state.name, state.color);
  root.add(labelSprite);

  const dispose = () => {
    carRig.dispose();
    planeRig.dispose();
    personGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    labelSprite.material.map?.dispose();
    labelSprite.material.dispose();
  };

  return {
    id: state.id,
    name: state.name,
    color: state.color,
    root,
    personGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    carRig,
    planeRig,
    labelSprite,
    targetPos: new THREE.Vector3(state.x, state.y, state.z),
    targetYaw: state.yaw,
    vehicle: state.vehicle,
    speed: state.speed,
    airborne: state.airborne,
    hp: state.hp,
    dispose,
  };
}

export function updateRemoteAvatars(
  avatars: Map<string, RemoteAvatar>,
  dt: number,
  elapsed: number
): void {
  for (const a of avatars.values()) {
    a.root.position.lerp(a.targetPos, Math.min(dt * 12, 1));
    let diff = a.targetYaw - a.root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    a.root.rotation.y += diff * Math.min(dt * 12, 1);

    a.personGroup.visible = a.vehicle === 'foot';
    a.carRig.root.visible = a.vehicle === 'car';
    a.planeRig.root.visible = a.vehicle === 'plane';

    if (a.vehicle === 'plane') {
      a.labelSprite.position.y = 3.5;
      a.planeRig.propellerHub.rotation.z += dt * 36;
      a.planeRig.shadowMesh.position.y = -Math.max(a.root.position.y, 0.1) + 0.08;
    } else if (a.vehicle === 'car') {
      a.labelSprite.position.y = 2.6;
      const wheelDelta = (a.speed * dt) / 0.42;
      a.carRig.wheelSpinners.forEach((w) => {
        w.rotation.x += wheelDelta;
      });
    } else {
      a.labelSprite.position.y = 2.55;
      const swing = a.speed > 0.3 ? Math.sin(elapsed * 8.5) * 0.52 : 0;
      a.leftLeg.rotation.x = swing;
      a.rightLeg.rotation.x = -swing;
      a.leftArm.rotation.x = -swing * 0.85;
      a.rightArm.rotation.x = swing * 0.85;
    }
  }
}
