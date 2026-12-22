// The evening look: a low hemisphere fill, warm lamp point lights (one of
// them the single shadow-casting key light), and an off-screen TV glow
// light whose colour and intensity drift slowly to tint the room. A small
// environment map (RoomEnvironment through PMREMGenerator) is kept at low
// intensity so future metals read without lifting the evening mood.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function buildLighting(scene, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  // Low fill: cool dusk sky over a warm dark floor.
  const hemi = new THREE.HemisphereLight(0x2c3550, 0x1d150e, 0.3);
  scene.add(hemi);

  // Key lamp: the only shadow caster. High and left of centre so its pool
  // and the shadows it throws read over the rug and floor.
  const key = new THREE.PointLight(0xffb168, 24, 0, 2);
  key.position.set(-1.2, 3.0, -1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 0.3;
  key.shadow.camera.far = 18;
  key.shadow.bias = -0.004;
  key.shadow.normalBias = 0.02;
  key.userData.lamp = true;
  scene.add(key);

  // Second, softer lamp on the right side of the room.
  const lamp2 = new THREE.PointLight(0xff9e54, 4, 0, 2);
  lamp2.position.set(3.0, 1.6, -1.6);
  lamp2.userData.lamp = true;
  scene.add(lamp2);

  // TV glow: an off-screen screen to the right of the room at TV height,
  // so its light washes the right-hand wall and spills a soft tint onto
  // the floor edge instead of pooling in view. The screen itself is never
  // modelled. Colour and intensity are pure functions of sim time, so
  // step() reproduces every frame exactly.
  const tv = new THREE.PointLight(0x88aaff, 12, 0, 2);
  tv.position.set(6.5, 1.0, 1.0);
  scene.add(tv);

  // Small environment map for specular life (metals), kept low so it
  // tints rather than lights the evening.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  scene.environmentIntensity = 0.16;
  envScene.dispose();
  pmrem.dispose();

  // Drift anchors, in linear working space (setRGB takes working-space
  // values, so no colour-space conversion happens here).
  const TV_COOL = { r: 0.38, g: 0.56, b: 1.0 }; // bluish screen light
  const TV_WARM = { r: 1.0, g: 0.6, b: 0.32 }; // warm amber scene
  const TV_TEAL = { r: 0.4, g: 0.95, b: 0.76 }; // green-ish scene

  function update(t) {
    // Three slow sines at incommensurate frequencies mix the anchors.
    const w1 = 0.5 + 0.5 * Math.sin(t * 0.041 + 1.3);
    const w2 = 0.5 + 0.5 * Math.sin(t * 0.067 + 4.0);
    const w3 = 0.5 + 0.5 * Math.sin(t * 0.029 + 2.2);
    const sum = w1 + w2 + w3;
    tv.color.setRGB(
      (TV_COOL.r * w1 + TV_WARM.r * w2 + TV_TEAL.r * w3) / sum,
      (TV_COOL.g * w1 + TV_WARM.g * w2 + TV_TEAL.g * w3) / sum,
      (TV_COOL.b * w1 + TV_WARM.b * w2 + TV_TEAL.b * w3) / sum
    );
    // Slow swell, plus a faint fast flicker.
    let intensity =
      12 + 4.5 * Math.sin(t * 0.083 + 0.8) + 2.5 * Math.sin(t * 0.037 + 2.9);
    intensity *= 1 + 0.03 * Math.sin(t * 5.1) * Math.sin(t * 1.7 + 1.0);
    tv.intensity = intensity;
  }

  update(0);

  return {
    update,

    tvLight() {
      return { r: tv.color.r, g: tv.color.g, b: tv.color.b, intensity: tv.intensity };
    },

    info() {
      let shadowCasters = 0;
      let lamps = 0;
      scene.traverse((o) => {
        if (o.isLight) {
          if (o.castShadow) shadowCasters++;
          if (o.userData.lamp) lamps++;
        }
      });
      return {
        aces: renderer.toneMapping === THREE.ACESFilmicToneMapping,
        shadows: renderer.shadowMap.enabled,
        pcf: renderer.shadowMap.type === THREE.PCFShadowMap,
        env: !!scene.environment,
        hemi: !!hemi.parent,
        shadowCasters,
        lamps,
      };
    },
  };
}