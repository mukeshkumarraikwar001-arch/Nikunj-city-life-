import * as THREE from 'three';

export interface CityTexturePack {
  asphalt: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  plazaTile: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  facadeTerracotta: THREE.CanvasTexture;
  facadeLimestone: THREE.CanvasTexture;
  facadeGlass: THREE.CanvasTexture;
  facadeSlate: THREE.CanvasTexture;
  facadeBrick: THREE.CanvasTexture;
  facadeRoughness: THREE.CanvasTexture;
  awningStripe: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeAsphaltCanvas(): HTMLCanvasElement {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(101);

  ctx.fillStyle = '#383d44';
  ctx.fillRect(0, 0, size, size);

  // Aggregate stone speckle
  for (let i = 0; i < 18000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 46 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`;
    ctx.fillRect(x, y, rand() > 0.7 ? 2 : 1, rand() > 0.7 ? 2 : 1);
  }

  // Subtle tire wear bands
  const g1 = ctx.createLinearGradient(0, 0, size, 0);
  g1.addColorStop(0, 'rgba(0,0,0,0)');
  g1.addColorStop(0.28, 'rgba(20,22,25,0.22)');
  g1.addColorStop(0.5, 'rgba(0,0,0,0)');
  g1.addColorStop(0.72, 'rgba(20,22,25,0.22)');
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, size, size);

  return c;
}

function makeSidewalkCanvas(): HTMLCanvasElement {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(202);

  ctx.fillStyle = '#c8c3b8';
  ctx.fillRect(0, 0, size, size);

  const cells = 4;
  const step = size / cells;
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const shade = Math.floor((rand() - 0.5) * 14);
      ctx.fillStyle = `rgb(${198 + shade},${193 + shade},${182 + shade})`;
      ctx.fillRect(col * step + 3, row * step + 3, step - 6, step - 6);
    }
  }

  // Fine mineral grain
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const dark = rand() > 0.5;
    ctx.fillStyle = dark ? 'rgba(95,90,82,0.13)' : 'rgba(248,244,236,0.18)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Expansion joints
  ctx.strokeStyle = 'rgba(104,99,90,0.45)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= cells; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  return c;
}

function makePlazaTileCanvas(): HTMLCanvasElement {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(303);

  ctx.fillStyle = '#ddd4c4';
  ctx.fillRect(0, 0, size, size);

  const cells = 8;
  const step = size / cells;
  for (let r = 0; r < cells; r++) {
    for (let col = 0; col < cells; col++) {
      const alt = (r + col) % 2 === 0;
      const d = Math.floor((rand() - 0.5) * 10);
      if (alt) {
        ctx.fillStyle = `rgb(${224 + d},${216 + d},${201 + d})`;
      } else {
        ctx.fillStyle = `rgb(${205 + d},${196 + d},${182 + d})`;
      }
      ctx.fillRect(col * step + 2, r * step + 2, step - 4, step - 4);
    }
  }

  ctx.strokeStyle = 'rgba(120,110,96,0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= cells; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }
  return c;
}

function makeGrassCanvas(): HTMLCanvasElement {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(404);

  ctx.fillStyle = '#60894a';
  ctx.fillRect(0, 0, size, size);

  // Lawn mowing stripes
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(124,162,88,0.16)' : 'rgba(62,92,45,0.12)';
    ctx.fillRect(i * (size / 4), 0, size / 4, size);
  }

  for (let i = 0; i < 12000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = rand();
    if (r < 0.35) ctx.fillStyle = 'rgba(130,170,84,0.35)';
    else if (r < 0.7) ctx.fillStyle = 'rgba(72,108,52,0.35)';
    else ctx.fillStyle = 'rgba(154,182,98,0.28)';
    ctx.fillRect(x, y, 2, 4);
  }

  return c;
}

function makeContactShadowCanvas(): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.05,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(14, 20, 28, 0.58)');
  grad.addColorStop(0.55, 'rgba(14, 20, 28, 0.25)');
  grad.addColorStop(1, 'rgba(14, 20, 28, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

interface FacadeOptions {
  baseColor: string;
  trimColor: string;
  glassDark: string;
  glassLight: string;
  cols: number;
  rows: number;
  seed: number;
  isCurtainWall?: boolean;
  hasShutters?: boolean;
}

function makeFacadeCanvas(opts: FacadeOptions): HTMLCanvasElement {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(opts.seed);

  ctx.fillStyle = opts.baseColor;
  ctx.fillRect(0, 0, w, h);

  // Wall subtle surface variation
  for (let i = 0; i < 4200; i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, y, 4, 3);
  }

  const cellW = w / opts.cols;
  const cellH = h / opts.rows;

  // Horizontal cornices / floor slabs
  for (let r = 0; r < opts.rows; r++) {
    const y = r * cellH;
    ctx.fillStyle = opts.trimColor;
    ctx.fillRect(0, y, w, opts.isCurtainWall ? 5 : 8);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(0, y + (opts.isCurtainWall ? 5 : 8), w, 3);
  }

  // Vertical mullions for curtain walls
  if (opts.isCurtainWall) {
    ctx.fillStyle = opts.trimColor;
    for (let col = 0; col <= opts.cols; col++) {
      ctx.fillRect(col * cellW - 2, 0, 4, h);
    }
  }

  for (let r = 0; r < opts.rows; r++) {
    for (let col = 0; col < opts.cols; col++) {
      const padX = opts.isCurtainWall ? 5 : cellW * 0.21;
      const padTop = opts.isCurtainWall ? 10 : cellH * 0.22;
      const padBottom = opts.isCurtainWall ? 10 : cellH * 0.16;

      const wx = col * cellW + padX;
      const wy = r * cellH + padTop;
      const ww = cellW - padX * 2;
      const wh = cellH - padTop - padBottom;

      // Recessed window frame
      ctx.fillStyle = 'rgba(20, 26, 34, 0.45)';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);

      // Sky-reflective gradient glass
      const grad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      const bright = rand() > 0.65;
      const warmInterior = rand() > 0.78;
      if (warmInterior) {
        grad.addColorStop(0, '#c8a97e');
        grad.addColorStop(0.6, '#7a634c');
        grad.addColorStop(1, '#3b332d');
      } else {
        grad.addColorStop(0, bright ? opts.glassLight : opts.glassDark);
        grad.addColorStop(0.45, opts.glassLight);
        grad.addColorStop(1, opts.glassDark);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);

      // Subtle diagonal sky reflection glint
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + ww * 0.48, wy);
      ctx.lineTo(wx + ww * 0.12, wy + wh);
      ctx.lineTo(wx, wy + wh);
      ctx.closePath();
      ctx.fill();

      // Mullion crossbars
      ctx.fillStyle = opts.trimColor;
      ctx.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
      if (!opts.isCurtainWall) {
        ctx.fillRect(wx, wy + wh * 0.56, ww, 2.5);
        // Stone sill
        ctx.fillStyle = opts.trimColor;
        ctx.fillRect(wx - 5, wy + wh + 1, ww + 10, 6);
        if (opts.hasShutters) {
          ctx.fillStyle = '#384c45';
          ctx.fillRect(wx - 11, wy, 8, wh);
          ctx.fillRect(wx + ww + 3, wy, 8, wh);
        }
      }
    }
  }

  return c;
}

function makeFacadeRoughnessCanvas(): HTMLCanvasElement {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  // Matte walls (high roughness ~0.82 -> light gray)
  ctx.fillStyle = '#cfcfcf';
  ctx.fillRect(0, 0, w, h);

  const cols = 4;
  const rows = 4;
  const cellW = w / cols;
  const cellH = h / rows;
  // Glossy window glass (low roughness ~0.18 -> dark)
  ctx.fillStyle = '#2d2d2d';
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillRect(
        col * cellW + cellW * 0.21,
        r * cellH + cellH * 0.22,
        cellW * 0.58,
        cellH * 0.62
      );
    }
  }
  return c;
}

function makeAwningCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const stripes = 8;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#a84434' : '#f2eadc';
    ctx.fillRect(i * sw, 0, sw, c.height);
  }
  return c;
}

export function createCityTexturePack(renderer: THREE.WebGLRenderer): CityTexturePack {
  const anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  const asphalt = finalizeColorTexture(makeAsphaltCanvas(), anisotropy, 1, 1);
  const sidewalk = finalizeColorTexture(makeSidewalkCanvas(), anisotropy, 4, 4);
  const plazaTile = finalizeColorTexture(makePlazaTileCanvas(), anisotropy, 6, 6);
  const grass = finalizeColorTexture(makeGrassCanvas(), anisotropy, 4, 4);

  const contactShadow = new THREE.CanvasTexture(makeContactShadowCanvas());
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;

  const facadeTerracotta = finalizeColorTexture(
    makeFacadeCanvas({
      baseColor: '#c97e5d',
      trimColor: '#e8dfd1',
      glassDark: '#2c4154',
      glassLight: '#6e94b3',
      cols: 4,
      rows: 4,
      seed: 11,
      hasShutters: true,
    }),
    anisotropy
  );

  const facadeLimestone = finalizeColorTexture(
    makeFacadeCanvas({
      baseColor: '#d9d0c0',
      trimColor: '#b9af9e',
      glassDark: '#2f4558',
      glassLight: '#7ea2bf',
      cols: 4,
      rows: 4,
      seed: 22,
    }),
    anisotropy
  );

  const facadeGlass = finalizeColorTexture(
    makeFacadeCanvas({
      baseColor: '#4c6578',
      trimColor: '#9fb1be',
      glassDark: '#28455e',
      glassLight: '#7ab0d1',
      cols: 6,
      rows: 6,
      seed: 33,
      isCurtainWall: true,
    }),
    anisotropy
  );

  const facadeSlate = finalizeColorTexture(
    makeFacadeCanvas({
      baseColor: '#4a525c',
      trimColor: '#7a838e',
      glassDark: '#25394d',
      glassLight: '#668eb0',
      cols: 4,
      rows: 5,
      seed: 44,
    }),
    anisotropy
  );

  const facadeBrick = finalizeColorTexture(
    makeFacadeCanvas({
      baseColor: '#9e5c4a',
      trimColor: '#d8cfc0',
      glassDark: '#2d3f4d',
      glassLight: '#6c8ea6',
      cols: 4,
      rows: 4,
      seed: 55,
    }),
    anisotropy
  );

  const facadeRoughness = finalizeDataTexture(makeFacadeRoughnessCanvas(), anisotropy);
  const awningStripe = finalizeColorTexture(makeAwningCanvas(), anisotropy, 2, 1);

  const all = [
    asphalt,
    sidewalk,
    plazaTile,
    grass,
    contactShadow,
    facadeTerracotta,
    facadeLimestone,
    facadeGlass,
    facadeSlate,
    facadeBrick,
    facadeRoughness,
    awningStripe,
  ];

  return {
    asphalt,
    sidewalk,
    plazaTile,
    grass,
    contactShadow,
    facadeTerracotta,
    facadeLimestone,
    facadeGlass,
    facadeSlate,
    facadeBrick,
    facadeRoughness,
    awningStripe,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
