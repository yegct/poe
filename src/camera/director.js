// The directed camera (t011): the viewer never moves it. A slightly raised
// wide shot of couch, ottoman and rug drifts slowly around its base pose;
// the director glides between the wide shot and a face close-up with eased
// blends, shifts smoothly to keep Poe in frame when he goes somewhere the
// wide shot shows poorly, and widens the field of view on screens taller
// than they are wide. Everything is a pure function of simulated time (the
// drift) plus a damped follow state advanced by dt, so step() sequences
// reproduce the camera exactly.

import * as THREE from 'three';

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;

const BASE_FOV = 50; // vertical fov on a wide (16:9) screen
const REF_ASPECT = 16 / 9;
const MAX_FOV = 65; // cap on the portrait widening
const GLIDE_S = 2.2; // seconds a shot-to-shot glide takes

// Vertical field of view for a viewport aspect: the base fov on wide
// screens; on narrower ones the fov widens (towards keeping the horizontal
// field, capped) so the couch, ottoman and rug stay in frame when the
// screen is taller than wide.
export function fovForAspect(aspect) {
  if (!(aspect < REF_ASPECT)) return BASE_FOV;
  const tanH = Math.tan(BASE_FOV * 0.5 * DEG) * REF_ASPECT;
  return Math.min(2 * Math.atan(tanH / aspect) / DEG, MAX_FOV);
}

// Smootherstep easing for the glides.
function smooth01(t) {
  t = Math.min(1, Math.max(0, t));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// The wide shot's slow drift. Every term is a (1 - cos) rise from the base
// pose: zero offset and zero velocity at t = 0, so the base framing holds
// for the first seconds (earlier kept views step ~1 s and measure it) and
// the camera gathers speed gently into a slow breath around the room. The
// position and target terms use different periods so the path never quite
// repeats within a session.
const DRIFT = {
  pos: [
    { a: 0.3, period: 47 }, // x: the main slide across the room
    { a: 0.09, period: 61 }, // y: a gentle rise and fall
    { a: 0.16, period: 83 }, // z: a slow push in and out
  ],
  tgt: [
    { a: 0.1, period: 53 },
    { a: 0.05, period: 71 },
    { a: 0, period: 1 },
  ],
};

// The follow shift: how far Poe may roam (as |ndc|) before the director
// starts shifting, how strongly it chases him, and how fast it eases.
const FOLLOW = { margin: 0.72, gain: 1.0, tau: 1.4, maxShift: 1.2 };

export function createDirector(camera, { wide, face, getSubject, getHead }) {
  const widePos = new THREE.Vector3(...wide.pos);
  const wideTgt = new THREE.Vector3(...wide.target);
  const facePos = new THREE.Vector3(...face.pos);
  const faceTgt = new THREE.Vector3(...face.target);

  // The face shot's offset from Poe's head, measured once at build time
  // (the dog stands at his home spot): the close-up reproduces the preset's
  // framing there, and follows the head — position and orientation — wherever
  // a philosopher session or a debug glide finds him, so the face stays
  // framed front-on in any pose.
  let faceOffPos = null;
  let faceOffTgt = null;
  let faceBaseDist = 0;
  if (getHead) {
    const h = getHead();
    if (h && Number.isFinite(h.x)) {
      faceOffPos = new THREE.Vector3(
        face.pos[0] - h.x,
        face.pos[1] - h.y,
        face.pos[2] - h.z
      );
      faceOffTgt = new THREE.Vector3(
        face.target[0] - h.x,
        face.target[1] - h.y,
        face.target[2] - h.z
      );
      faceBaseDist = faceOffPos.length();
    }
  }
  // On screens narrower than they are wide the horizontal field shrinks, so
  // the face shot pulls back far enough that the head keeps its margins.
  const FACE_WIDTH_MIN = 0.5; // metres of headroom the close-up must show

  let staticMode = false; // a cam= preset was placed: the director stands down
  let initialStatic = false;
  let shot = 'wide'; // current (target) shot name
  let glide = null; // {pos, tgt, start} while blending between shots
  const follow = new THREE.Vector3(); // current follow shift (world metres)
  const curPos = new THREE.Vector3();
  const curTgt = new THREE.Vector3();
  const posePos = new THREE.Vector3();
  const poseTgt = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const ndc = new THREE.Vector3();
  const subjPos = new THREE.Vector3();
  const _fq = new THREE.Quaternion();
  const _fe = new THREE.Euler();
  const _fv = new THREE.Vector3();
  let following = false;
  let tNow = 0;

  // A valid camera matrix for the first frame's follow projection.
  camera.updateMatrixWorld();

  // The wide shot's pose at time t: base pose plus the drift.
  function widePose(t) {
    const px = DRIFT.pos[0].a * (1 - Math.cos((TAU * t) / DRIFT.pos[0].period));
    const py = DRIFT.pos[1].a * (1 - Math.cos((TAU * t) / DRIFT.pos[1].period));
    const pz = DRIFT.pos[2].a * (1 - Math.cos((TAU * t) / DRIFT.pos[2].period));
    const tx = DRIFT.tgt[0].a * (1 - Math.cos((TAU * t) / DRIFT.tgt[0].period));
    const ty = DRIFT.tgt[1].a * (1 - Math.cos((TAU * t) / DRIFT.tgt[1].period));
    posePos.set(widePos.x + px, widePos.y + py, widePos.z + pz);
    poseTgt.set(wideTgt.x + tx, wideTgt.y + ty, wideTgt.z);
  }

  // Where the follow shift wants to be, from where Poe is in the frame the
  // camera had last frame: pan the target (and half the position) so he
  // comes back inside the margin box.
  function followDesired() {
    const p = getSubject();
    if (!p) return false;
    subjPos.set(p.x, p.y + 0.35, p.z);
    ndc.copy(subjPos).project(camera);
    if (!Number.isFinite(ndc.x) || !Number.isFinite(ndc.y)) return false;
    const cx = Math.min(FOLLOW.margin, Math.max(-FOLLOW.margin, ndc.x));
    const cy = Math.min(FOLLOW.margin, Math.max(-FOLLOW.margin, ndc.y));
    const ex = ndc.x - cx;
    const ey = ndc.y - cy;
    if (ex === 0 && ey === 0) return false;
    const dist = camera.position.distanceTo(subjPos);
    const halfH = dist * Math.tan(camera.fov * 0.5 * DEG);
    const halfW = halfH * camera.aspect;
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    desired
      .copy(right)
      .multiplyScalar(ex * FOLLOW.gain * halfW)
      .addScaledVector(up, ey * FOLLOW.gain * halfH);
    if (desired.length() > FOLLOW.maxShift) {
      desired.setLength(FOLLOW.maxShift);
    }
    return true;
  }

  return {
    // A cam= URL preset was placed immediately: the director stops moving
    // the camera (it still adapts the field of view).
    setStatic(on) {
      staticMode = on;
      initialStatic = on;
      if (on) {
        glide = null;
        follow.set(0, 0, 0);
        following = false;
      }
    },

    // Begin a smooth glide to the named shot ("wide" or "face"); it
    // completes in about GLIDE_S seconds. The shot name switches at once;
    // the pose blends with easing.
    setShot(name) {
      if (name !== 'wide' && name !== 'face') return;
      staticMode = false;
      if (name === shot && !glide) return;
      glide = { pos: curPos.clone(), tgt: curTgt.clone(), start: tNow };
      shot = name;
    },

    // Back to the initial state (used by debug.restart()).
    reset() {
      staticMode = initialStatic;
      shot = 'wide';
      glide = null;
      follow.set(0, 0, 0);
      following = false;
      if (staticMode) return;
      widePose(0);
      curPos.copy(posePos);
      curTgt.copy(poseTgt);
    },

    info() {
      return {
        shot: staticMode ? 'static' : shot,
        fov: camera.fov,
        following,
      };
    },

    update(t, dt) {
      tNow = t;

      // The field of view always adapts to the viewport (portrait widens).
      const fov = fovForAspect(window.innerWidth / window.innerHeight);
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      if (staticMode) return;

      if (shot === 'wide') {
        widePose(t);
      } else {
        // The face shot frames the head wherever it is: the preset's offsets
        // ride the head's orientation, and on narrow screens the position
        // pulls back so the head keeps its horizontal margins.
        const h = getHead ? getHead() : null;
        if (h && faceOffPos && Number.isFinite(h.x)) {
          _fe.set(h.rx, h.ry, h.rz);
          _fq.setFromEuler(_fe);
          _fv.copy(faceOffPos).applyQuaternion(_fq);
          const dReq = FACE_WIDTH_MIN /
            (2 * Math.tan(camera.fov * 0.5 * DEG) * Math.max(0.2, camera.aspect));
          _fv.multiplyScalar(Math.max(1, dReq / faceBaseDist));
          posePos.set(h.x + _fv.x, h.y + _fv.y, h.z + _fv.z);
          _fv.copy(faceOffTgt).applyQuaternion(_fq);
          poseTgt.set(h.x + _fv.x, h.y + _fv.y, h.z + _fv.z);
        } else {
          posePos.copy(facePos);
          poseTgt.copy(faceTgt);
        }
      }

      let pos = posePos;
      let tgt = poseTgt;
      if (glide) {
        const s = smooth01((t - glide.start) / GLIDE_S);
        pos = new THREE.Vector3().lerpVectors(glide.pos, posePos, s);
        tgt = new THREE.Vector3().lerpVectors(glide.tgt, poseTgt, s);
        if (s >= 1) glide = null;
      }

      // The follow shift only belongs to the wide shot; away from it the
      // shift eases out so the glide home is smooth.
      if (shot === 'wide' && !glide) {
        const active = followDesired();
        const k = 1 - Math.exp(-dt / FOLLOW.tau);
        if (active) follow.lerp(desired, k);
        else follow.multiplyScalar(1 - k);
        following = follow.lengthSq() > 4e-4;
        pos = pos.clone().addScaledVector(follow, 0.5);
        tgt = tgt.clone().add(follow);
      } else if (follow.lengthSq() > 4e-4) {
        follow.multiplyScalar(Math.exp(-dt / 0.6));
        following = follow.lengthSq() > 4e-4;
      } else {
        following = false;
      }

      curPos.copy(pos);
      curTgt.copy(tgt);
      camera.position.copy(pos);
      camera.lookAt(tgt);
      camera.updateMatrixWorld();
    },
  };
}