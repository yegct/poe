// The room shell: a wood-plank floor, two walls meeting in a corner, and a
// rug with a procedural woven pattern. Every texture is painted on a canvas
// at load time; nothing is fetched from the network.

import * as THREE from 'three';
import { mulberry32 } from './sim.js';

// Paint `draw` on a square canvas and wrap it in a CanvasTexture.
function makeTexture(size, draw, { repeat = null, aniso = 1 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.anisotropy = aniso;
  return tex;
}

// Low-contrast random dots, for grain and fibre feel.
function speckle(ctx, s, rnd, count, alpha) {
  for (let i = 0; i < count; i++) {
    const x = rnd() * s;
    const y = rnd() * s;
    const dark = rnd() < 0.5;
    ctx.fillStyle = dark
      ? `rgba(20,12,6,${alpha * (0.4 + rnd() * 0.6)})`
      : `rgba(235,215,185,${alpha * (0.3 + rnd() * 0.5)})`;
    ctx.fillRect(x, y, 1 + rnd(), 1 + rnd());
  }
}

// --- wood floor ----------------------------------------------------------

// Planks run along the canvas x (world x). Two planks per tile row, half a
// plank wide per row offset (brick stagger). A plank that crosses the tile
// edge is drawn on both sides from the same per-plank seed, so its shade
// and grain continue seamlessly across the repeat.
function drawWood(ctx, s) {
  const rnd = mulberry32(0x51a7e3);
  ctx.fillStyle = '#5c452f';
  ctx.fillRect(0, 0, s, s);

  const rows = 8;
  const rowH = s / rows;
  const plankW = s / 2;

  // Per-plank shade, keyed by (row, plank index within the row's period),
  // so the two halves of a wrapping plank agree.
  const shades = [];
  for (let i = 0; i < rows * 2; i++) shades.push(0.88 + rnd() * 0.22);

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * plankW * 0.5;
    for (let k = -1; k <= 2; k++) {
      const pi = ((k % 2) + 2) % 2;
      const shade = shades[r * 2 + pi];
      const x = offset + k * plankW;
      const base = [116 * shade, 88 * shade, 60 * shade];
      ctx.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`;
      ctx.fillRect(x + 1, r * rowH + 1, plankW - 2, rowH - 2);

      // Grain streaks along the plank, seeded per plank so wrapping halves
      // match.
      const grain = mulberry32(0x9e37 + r * 31 + pi * 7);
      for (let g = 0; g < 8; g++) {
        const gy = r * rowH + 4 + grain() * (rowH - 8);
        const dark = grain() < 0.62;
        const a = 0.05 + grain() * 0.1;
        ctx.strokeStyle = dark
          ? `rgba(42,28,15,${a})`
          : `rgba(224,196,158,${a * 0.7})`;
        ctx.lineWidth = 0.6 + grain() * 1.5;
        ctx.beginPath();
        ctx.moveTo(x + 2, gy);
        ctx.quadraticCurveTo(
          x + plankW / 2,
          gy + (grain() - 0.5) * 4,
          x + plankW - 2,
          gy + (grain() - 0.5) * 2
        );
        ctx.stroke();
      }
      // Butt-joint seam at the plank's start edge.
      ctx.fillStyle = 'rgba(28,18,10,0.55)';
      ctx.fillRect(x, r * rowH + 1, 1.5, rowH - 2);
    }
    // Seam along the bottom of each row.
    ctx.fillStyle = 'rgba(28,18,10,0.5)';
    ctx.fillRect(0, r * rowH, s, 1.5);
  }

  speckle(ctx, s, rnd, 2400, 0.05);
}

// --- woven rug -----------------------------------------------------------

// A basket-weave of small cells (two threads per cell, alternating
// horizontal/vertical per block), an ochre border with pinstripes, and
// fibre noise. One texture covers the whole rug top.
function drawRug(ctx, s) {
  const rnd = mulberry32(0x2c1be5);
  ctx.fillStyle = '#6e3a30';
  ctx.fillRect(0, 0, s, s);

  const cell = 8;
  const block = cell * 2;
  const base = [122, 63, 50];
  for (let y = 0; y < s; y += cell) {
    for (let x = 0; x < s; x += cell) {
      const horiz = ((Math.floor(x / block) + Math.floor(y / block)) % 2) === 0;
      const shade = 0.82 + rnd() * 0.36;
      // Occasional heathered cell, shifted toward ochre or dark red.
      let c = [base[0] * shade, base[1] * shade, base[2] * shade];
      const tint = rnd();
      if (tint < 0.12) c = [c[0] * 1.25 + 20, c[1] * 1.05, c[2] * 0.8];
      else if (tint < 0.22) c = [c[0] * 0.8, c[1] * 0.75, c[2] * 0.85];
      ctx.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
      ctx.fillRect(x, y, cell, cell);

      // Two thread highlights along the cell's weave direction.
      ctx.strokeStyle = `rgba(240,205,170,${0.05 + rnd() * 0.07})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (horiz) {
        ctx.moveTo(x + 1, y + cell * 0.3);
        ctx.lineTo(x + cell - 1, y + cell * 0.3);
        ctx.moveTo(x + 1, y + cell * 0.7);
        ctx.lineTo(x + cell - 1, y + cell * 0.7);
      } else {
        ctx.moveTo(x + cell * 0.3, y + 1);
        ctx.lineTo(x + cell * 0.3, y + cell - 1);
        ctx.moveTo(x + cell * 0.7, y + 1);
        ctx.lineTo(x + cell * 0.7, y + cell - 1);
      }
      ctx.stroke();
      // Dark gap on two cell edges, for weave relief.
      ctx.fillStyle = 'rgba(30,14,10,0.35)';
      if (horiz) {
        ctx.fillRect(x, y + cell - 1, cell, 1);
        ctx.fillRect(x + cell - 1, y, 1, cell);
      } else {
        ctx.fillRect(x, y, cell, 1);
        ctx.fillRect(x + cell - 1, y, 1, cell);
      }
    }
  }

  // Border: wide ochre band, dark pinstripe, thin cream line.
  ctx.strokeStyle = '#c1955f';
  ctx.lineWidth = 22;
  ctx.strokeRect(21, 21, s - 42, s - 42);
  ctx.strokeStyle = 'rgba(120,80,40,0.35)';
  ctx.lineWidth = 2;
  for (let i = -s; i < s; i += 7) {
    ctx.beginPath();
    ctx.moveTo(i, 10);
    ctx.lineTo(i + 22, 32);
    ctx.stroke();
  }
  ctx.strokeStyle = '#33201b';
  ctx.lineWidth = 4;
  ctx.strokeRect(38, 38, s - 76, s - 76);
  ctx.strokeStyle = '#d8c39a';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, s - 92, s - 92);

  speckle(ctx, s, rnd, 5200, 0.06);
}

// --- wall plaster --------------------------------------------------------

function drawPlaster(ctx, s) {
  const rnd = mulberry32(0x77b3a1);
  ctx.fillStyle = '#8f8577';
  ctx.fillRect(0, 0, s, s);

  // Soft blotches, kept away from the edges so the repeat stays smooth.
  for (let i = 0; i < 14; i++) {
    const x = s * (0.15 + rnd() * 0.7);
    const y = s * (0.15 + rnd() * 0.7);
    const r = s * (0.08 + rnd() * 0.16);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.015 + rnd() * 0.025;
    g.addColorStop(0, rnd() < 0.5 ? `rgba(255,244,225,${a})` : `rgba(40,34,26,${a})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Fine tooth.
  const img = ctx.getImageData(0, 0, s, s);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 6;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

// --- build ---------------------------------------------------------------

export function buildRoom(scene, renderer) {
  const aniso = renderer.capabilities.getMaxAnisotropy();

  // Floor: 18 x 18 m centred on (2, 0, 2); plank tile covers 2 m.
  const woodTex = makeTexture(512, drawWood, { repeat: [9, 9], aniso });
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(2, 0, 2);
  floor.receiveShadow = true;
  scene.add(floor);

  // Two walls meeting at the corner (x = -3.5, z = -3.5), 6 m tall.
  const plasterTex = makeTexture(256, drawPlaster, { repeat: [6, 2], aniso });
  const wallMat = new THREE.MeshStandardMaterial({
    map: plasterTex,
    roughness: 0.96,
  });

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 6), wallMat);
  backWall.position.set(2, 3, -3.5); // faces +z, into the room
  backWall.receiveShadow = true;
  scene.add(backWall);

  const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 6), wallMat);
  sideWall.rotation.y = Math.PI / 2; // faces +x, into the room
  sideWall.position.set(-3.5, 3, 2);
  sideWall.receiveShadow = true;
  scene.add(sideWall);

  // Rug: a thin box so it has an edge; the woven texture covers the top.
  const rugTex = makeTexture(512, drawRug, { aniso });
  const rugTop = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 });
  const rugSide = new THREE.MeshStandardMaterial({ color: 0x45261f, roughness: 1 });
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.04, 2.6),
    [rugSide, rugSide, rugTop, rugSide, rugSide, rugSide]
  );
  rug.position.set(0.15, 0.02, 0.85);
  rug.rotation.y = -0.05;
  rug.receiveShadow = true;
  scene.add(rug);

  const rugTextured = !!(
    rugTop.map && rugTop.map.isCanvasTexture &&
    rugTop.map.image instanceof HTMLCanvasElement
  );

  return {
    info() {
      return {
        floor: !!floor.parent,
        walls: (backWall.parent ? 1 : 0) + (sideWall.parent ? 1 : 0),
        rug: !!rug.parent,
        rugTextured,
      };
    },
  };
}