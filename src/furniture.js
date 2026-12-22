// Furniture and small props (t003): a grey-green fabric couch with cushions
// and a dark throw blanket, a round ottoman on the rug, a side table with a
// book and a mug, and a dog ball. Everything is built from primitives,
// RoundedBoxGeometry and a LatheGeometry; the fabrics are procedural woven
// canvas textures (sRGB colour maps). Every mesh casts and receives shadows.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mulberry32 } from './sim.js';

// --- woven fabric texture --------------------------------------------------

// Plain weave: alternating horizontal/vertical thread cells with per-thread
// shade jitter, two thread highlights per cell and a dark gap on two edges,
// plus fine fibre noise. The cell grid divides the canvas, so the tile
// repeats seamlessly.
function drawFabric(ctx, s, base, seed) {
  const rnd = mulberry32(seed);
  const t = s / 40; // thread width in px: 40 threads per tile
  ctx.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
  ctx.fillRect(0, 0, s, s);

  for (let y = 0; y < s; y += t) {
    for (let x = 0; x < s; x += t) {
      const horiz = ((x / t + y / t) % 2) === 0;
      const j = 0.93 + rnd() * 0.14;
      const lift = horiz ? 1.045 : 0.955; // warp over weft reads lighter
      const c = [
        Math.min(255, base[0] * j * lift),
        Math.min(255, base[1] * j * lift),
        Math.min(255, base[2] * j * lift),
      ];
      ctx.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
      ctx.fillRect(x, y, t, t);

      // Two thread highlights along the cell's weave direction.
      ctx.strokeStyle = `rgba(255,244,224,${0.04 + rnd() * 0.05})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (horiz) {
        ctx.moveTo(x + 1, y + t * 0.3);
        ctx.lineTo(x + t - 1, y + t * 0.3);
        ctx.moveTo(x + 1, y + t * 0.7);
        ctx.lineTo(x + t - 1, y + t * 0.7);
      } else {
        ctx.moveTo(x + t * 0.3, y + 1);
        ctx.lineTo(x + t * 0.3, y + t - 1);
        ctx.moveTo(x + t * 0.7, y + 1);
        ctx.lineTo(x + t * 0.7, y + t - 1);
      }
      ctx.stroke();

      // Dark gap on two cell edges, for weave relief.
      ctx.fillStyle = 'rgba(10,8,6,0.22)';
      if (horiz) {
        ctx.fillRect(x, y + t - 1, t, 1);
        ctx.fillRect(x + t - 1, y, 1, t);
      } else {
        ctx.fillRect(x, y, t, 1);
        ctx.fillRect(x + t - 1, y, 1, t);
      }
    }
  }

  // Fine fibre noise.
  const img = ctx.getImageData(0, 0, s, s);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 7;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

// Paint a fabric tile for a hex colour and wrap it in a CanvasTexture.
function makeFabricTexture(hex, seed, aniso) {
  const size = 240; // 40 whole threads per tile: seamless repeat
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  drawFabric(
    canvas.getContext('2d'),
    size,
    [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255],
    seed
  );
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = aniso;
  return tex;
}

// Box-project the UVs by world size (dominant-normal axis), so the weave has
// the same scale on every face of every rounded box instead of being
// stretched per face. `scale` is UV units per metre.
function weaveUV(geo, scale) {
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let u, v;
    if (nx >= ny && nx >= nz) {
      u = z;
      v = y;
    } else if (ny >= nz) {
      u = x;
      v = z;
    } else {
      u = x;
      v = y;
    }
    uv.setXY(i, u * scale, v * scale);
  }
  uv.needsUpdate = true;
}

// --- build ------------------------------------------------------------------

// Tile size of one weave repeat in metres.
const TILE = 0.3;

export function buildFurniture(scene, renderer) {
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const group = new THREE.Group();
  scene.add(group);

  function fabricMat(hex, seed) {
    return new THREE.MeshStandardMaterial({
      map: makeFabricTexture(hex, seed, aniso),
      roughness: 0.95,
      metalness: 0,
    });
  }

  // Rounded box with world-scaled weave UVs.
  function rbox(w, h, d, r) {
    const g = new RoundedBoxGeometry(w, h, d, 2, r);
    weaveUV(g, 1 / TILE);
    return g;
  }

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c4128,
    roughness: 0.6,
  });

  // --- couch ---------------------------------------------------------------
  // Against the back wall, facing +z into the room.
  const COUCH = { x: 0.4, z: -2.9 };
  const couch = new THREE.Group();
  couch.position.set(COUCH.x, 0, COUCH.z);
  group.add(couch);

  const couchFabric = fabricMat(0x66755f, 0x1f3a51); // grey-green

  // Four small wooden feet.
  const footGeo = new THREE.CylinderGeometry(0.035, 0.028, 0.09, 12);
  for (const [fx, fz] of [
    [-1.0, -0.38],
    [1.0, -0.38],
    [-1.0, 0.38],
    [1.0, 0.38],
  ]) {
    const foot = new THREE.Mesh(footGeo, woodMat);
    foot.position.set(fx, 0.045, fz);
    couch.add(foot);
  }

  // Base frame, arms, backrest.
  const base = new THREE.Mesh(rbox(2.2, 0.28, 0.95, 0.06), couchFabric);
  base.position.set(0, 0.23, 0);
  couch.add(base);

  for (const ax of [-0.98, 0.98]) {
    const arm = new THREE.Mesh(rbox(0.24, 0.36, 0.95, 0.09), couchFabric);
    arm.position.set(ax, 0.55, 0);
    couch.add(arm);
  }

  const backrest = new THREE.Mesh(rbox(2.2, 0.56, 0.22, 0.06), couchFabric);
  backrest.position.set(0, 0.65, -0.365);
  couch.add(backrest);

  // Seat cushions (2), resting on the base.
  const seatGeo = rbox(1.02, 0.17, 0.66, 0.06);
  const cushions = [];
  for (const cx of [-0.52, 0.52]) {
    const seat = new THREE.Mesh(seatGeo, couchFabric);
    seat.position.set(cx, 0.455, 0.09);
    couch.add(seat);
    cushions.push(seat);
  }

  // Back cushions (2), leaning against the backrest.
  const backGeo = rbox(1.02, 0.44, 0.16, 0.06);
  for (const cx of [-0.52, 0.52]) {
    const back = new THREE.Mesh(backGeo, couchFabric);
    back.position.set(cx, 0.73, -0.21);
    back.rotation.x = -0.14;
    couch.add(back);
    cushions.push(back);
  }

  // Throw pillows (2), propped in the corners.
  const pillowGeo = rbox(0.42, 0.42, 0.14, 0.07);
  const pillowA = new THREE.Mesh(pillowGeo, fabricMat(0xcfc0a0, 0x51c3));
  pillowA.position.set(-0.55, 0.71, -0.13);
  pillowA.rotation.set(-0.18, 0.1, 0.26);
  couch.add(pillowA);
  cushions.push(pillowA);
  const pillowB = new THREE.Mesh(pillowGeo, fabricMat(0xa85f3f, 0x77d2));
  pillowB.position.set(0.72, 0.71, -0.13);
  pillowB.rotation.set(-0.18, -0.12, -0.3);
  couch.add(pillowB);
  cushions.push(pillowB);

  // Dark throw blanket draped over the left arm: a pad on top with one
  // long panel hanging down the outside, tilted as if it fell there.
  const throwMat = fabricMat(0x38342f, 0x2b96);
  const throwTop = new THREE.Mesh(rbox(0.34, 0.08, 0.78, 0.035), throwMat);
  throwTop.position.set(-0.98, 0.75, 0.02);
  throwTop.rotation.set(0.02, 0, 0.05);
  couch.add(throwTop);
  const throwHang = new THREE.Mesh(rbox(0.06, 0.66, 0.62, 0.03), throwMat);
  throwHang.position.set(-1.125, 0.43, 0.04);
  throwHang.rotation.z = 0.05;
  throwHang.rotation.x = -0.05;
  couch.add(throwHang);

  // --- ottoman ---------------------------------------------------------------
  // Round, on the rug, between couch and camera. A lathe: profile from the
  // axis along the bottom, up the outer wall, inwards across the domed top
  // (bottom-to-top on the wall keeps the normals outwards).
  const OTTOMAN = { x: 0.15, z: 1.15 };
  // Light oatmeal: stands out from the dark red rug even on its dim front
  // side in the wide shot.
  const ottomanTex = makeFabricTexture(0xcdbd97, 0x64a1, aniso);
  ottomanTex.repeat.set(10, 4);
  const ottomanFabric = new THREE.MeshStandardMaterial({
    map: ottomanTex,
    roughness: 0.95,
    metalness: 0,
  });
  const profile = [
    new THREE.Vector2(0.002, 0),
    new THREE.Vector2(0.3, 0),
    new THREE.Vector2(0.44, 0.02),
    new THREE.Vector2(0.5, 0.1),
    new THREE.Vector2(0.5, 0.3),
    new THREE.Vector2(0.465, 0.4),
    new THREE.Vector2(0.34, 0.45),
    new THREE.Vector2(0.16, 0.465),
    new THREE.Vector2(0.002, 0.47),
  ];
  const ottoman = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), ottomanFabric);
  ottoman.position.set(OTTOMAN.x, 0.04, OTTOMAN.z); // rug top is at y 0.04
  group.add(ottoman);

  // --- side table with book and mug ------------------------------------------

  const TABLE = { x: 1.85, z: -2.7 };
  const table = new THREE.Group();
  table.position.set(TABLE.x, 0, TABLE.z);
  group.add(table);

  const tableTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.035, 28),
    woodMat
  );
  tableTop.position.y = 0.5325;
  table.add(tableTop);
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.05, 0.485, 14),
    woodMat
  );
  pedestal.position.y = 0.2725;
  table.add(pedestal);
  const tableFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.18, 0.03, 20),
    woodMat
  );
  tableFoot.position.y = 0.015;
  table.add(tableFoot);

  // Book lying on the table: two covers with pages between.
  const book = new THREE.Group();
  book.position.set(-0.05, 0.55, -0.08);
  book.rotation.y = 0.35;
  table.add(book);
  const coverMat = new THREE.MeshStandardMaterial({
    color: 0x7c3a34,
    roughness: 0.7,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xe9dcc2,
    roughness: 0.9,
  });
  const coverGeo = new THREE.BoxGeometry(0.24, 0.012, 0.17);
  const coverBottom = new THREE.Mesh(coverGeo, coverMat);
  coverBottom.position.y = 0.006;
  book.add(coverBottom);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.03, 0.155), pageMat);
  pages.position.y = 0.027;
  book.add(pages);
  const coverTop = new THREE.Mesh(coverGeo, coverMat);
  coverTop.position.y = 0.048;
  book.add(coverTop);

  // Mug standing on the table.
  const mug = new THREE.Group();
  mug.position.set(0.14, 0.55, 0.12);
  table.add(mug);
  const mugMat = new THREE.MeshStandardMaterial({
    color: 0x7d9a8f,
    roughness: 0.35,
  });
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.038, 0.095, 20),
    mugMat
  );
  mugBody.position.y = 0.0475;
  mug.add(mugBody);
  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.008, 10, 24),
    mugMat
  );
  mugHandle.position.set(0.05, 0.052, 0);
  mugHandle.rotation.y = Math.PI / 2;
  mug.add(mugHandle);
  const coffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.004, 20),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.25 })
  );
  coffee.position.y = 0.092;
  mug.add(coffee);

  // --- dog ball ---------------------------------------------------------------

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0xb5c14e, roughness: 0.5 })
  );
  // On the rug, out by the far corner: clear of the ring Poe runs around the
  // ottoman (t008), which would otherwise pass straight through it.
  ball.position.set(1.6, 0.125, 1.85);
  ball.castShadow = true;
  group.add(ball);

  // Every furniture mesh casts and receives shadows.
  group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  // --- info and camera presets -------------------------------------------------

  const isFabric = (m) =>
    !!(m.map && m.map.isCanvasTexture &&
      m.map.image instanceof HTMLCanvasElement);

  return {
    // Static camera presets for the checks; main.js applies them by URL.
    presets: {
      sofa: { pos: [COUCH.x, 1.2, -0.3], target: [COUCH.x, 0.48, COUCH.z] },
      // From the front-right: the open side of the room shell stays out of
      // frame and the rug fills the background.
      ottoman: { pos: [0.9, 0.95, 2.9], target: [OTTOMAN.x, 0.28, OTTOMAN.z] },
    },

    // World centre of the ottoman (t008): what the run laps around.
    ottomanAt: () => ({ x: OTTOMAN.x, z: OTTOMAN.z }),

    // World spots for the nap (t009): a point on the seat-cushion top the
    // dog's root rests on, and a spot on the floor in front of the couch.
    napSpots: () => ({
      seat: { x: COUCH.x - 0.18, y: 0.55, z: COUCH.z + 0.15 },
      front: { x: COUCH.x, z: COUCH.z + 1.1 },
    }),

    info() {
      let receiveShadows = true;
      group.traverse((o) => {
        if (o.isMesh && !o.receiveShadow) receiveShadows = false;
      });
      return {
        couch: !!couch.parent,
        cushions: cushions.length,
        throw: !!throwTop.parent && !!throwHang.parent,
        ottoman: !!ottoman.parent,
        sideTable: !!table.parent,
        book: !!book.parent,
        mug: !!mug.parent,
        ball: !!ball.parent,
        couchFabric: isFabric(couchFabric),
        ottomanFabric: isFabric(ottomanFabric),
        ottomanAt: { x: OTTOMAN.x, z: OTTOMAN.z },
        receiveShadows,
      };
    },
  };
}