import * as T from "three";
import { createDrone } from "./drone.js";

const { lerp, smootherstep } = T.MathUtils;
const length = 8;
const screenWidth = 1440;
const screenHeight = 960;
const canvas = document.querySelector("canvas");
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(screenWidth, screenHeight, false);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.14;

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, screenWidth / screenHeight, .045, 70);
const aim = new T.Vector3();
const { root, sections } = createDrone();
scene.add(root);

function softboxes() {
  const studio = new T.Scene();
  studio.background = new T.Color(0x18211e);
  const panels = [
    { dimensions: [6, 3], position: [-4, 6, 4], rgb: [4.9, 5.5, 6.1] },
    { dimensions: [7, 1.8], position: [4, 4, -5], rgb: [3.9, 5, 2.3] },
    { dimensions: [3, 5], position: [4, 2, 5], rgb: [1.9, 2.2, 2.03] },
    { dimensions: [6, 1], position: [-.5, 5, -3], rgb: [2.9, 4, 4.6] },
  ];
  for (const { dimensions, position, rgb } of panels) {
    const panel = new T.Mesh(new T.PlaneGeometry(...dimensions), new T.MeshBasicMaterial({
      color: new T.Color(...rgb),
      side: T.DoubleSide,
    }));
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  const generator = new T.PMREMGenerator(renderer);
  const target = generator.fromScene(studio, .055, .1, 24, { size: 128 });
  studio.traverse((object) => {
    object.geometry?.dispose();
    object.material?.dispose();
  });
  generator.dispose();
  return target;
}

scene.environment = softboxes().texture;
scene.environmentIntensity = .96;
scene.add(new T.HemisphereLight(0xe4f0ec, 0x54655c, 1.05));

function light(color, power, position) {
  const lamp = new T.DirectionalLight(color, power);
  lamp.position.set(...position);
  scene.add(lamp);
  return lamp;
}

light(0xe2efff, 4.1, [-3, 4.5, 4]);
light(0xf1faf0, 1.12, [4, .1, 6]);
const rim = light(0xcce992, 4.6, [4.6, 3.4, -5]);

const picture = document.createElement("canvas");
picture.width = screenWidth;
picture.height = screenHeight;
const ctx = picture.getContext("2d", { alpha: false });

function fillBackdrop(x, y, glow) {
  ctx.fillStyle = "#101b16";
  ctx.fillRect(0, 0, screenWidth, screenHeight);
  const background = ctx.createRadialGradient(x, y, 14, x, y, screenWidth * .64);
  background.addColorStop(0, `rgba(105, 126, 85, ${glow})`);
  background.addColorStop(.37, "rgba(68, 93, 73, .54)");
  background.addColorStop(.72, "rgba(34, 55, 44, .18)");
  background.addColorStop(1, "rgba(16, 27, 22, 0)");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, screenWidth, screenHeight);
}

function fillShadow(x, y, size, strength) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, .22);
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
  shadow.addColorStop(0, `rgba(0, 10, 5, ${strength})`);
  shadow.addColorStop(.52, `rgba(0, 10, 5, ${strength * .45})`);
  shadow.addColorStop(1, "rgba(0, 10, 5, 0)");
  ctx.fillStyle = shadow;
  ctx.fillRect(-size, -size, size * 2, size * 2);
  ctx.restore();
}

function project(yaw, pitch, distance, target) {
  aim.set(...target);
  const radius = distance * Math.cos(pitch);
  camera.position.set(aim.x + radius * Math.sin(yaw), aim.y + distance * Math.sin(pitch), aim.z + radius * Math.cos(yaw));
  camera.lookAt(aim);
}

function fullShot(t, finish) {
  const phase = finish ? smootherstep(t, 6.36, length) : smootherstep(t, 0, 2.48);
  const spread = finish ? smootherstep(t, 4.18, 5.38) * (1 - smootherstep(t, 5.82, 7.45)) : 0;
  const yaw = finish ? lerp(-.27, .54, phase) : lerp(.54, 1.04, phase);
  const pitch = finish ? lerp(.49, .37, phase) : lerp(.37, .27, phase);
  const distance = (finish ? lerp(8.6, 8.55, phase) : lerp(8.55, 7.65, phase)) + spread * 3;
  project(yaw, pitch, distance, [0, -.04, .17]);
  root.position.y = 0;
  root.rotation.set(0, 0, 0);
  fillBackdrop(790 + 72 * (finish ? phase : 1 - phase), 423, .67 + .1 * spread);
  fillShadow(screenWidth * .49, screenHeight * .77, 490, .55 - .15 * spread);
  return spread;
}

function macroShot(t) {
  const phase = smootherstep(t, 2.48, 4.18);
  project(lerp(.48, -.38, phase), lerp(.25, .07, phase), lerp(3.55, 2.97, phase),
    [lerp(-.05, .06, phase), lerp(-.29, -.57, phase), lerp(1.28, 1.51, phase)]);
  root.position.y = 0;
  root.rotation.set(0, 0, 0);
  fillBackdrop(lerp(990, 660, phase), 345, .69);
  return 0;
}

function setAssembly(spread) {
  for (const { group, home, offset, rotate, delay } of sections) {
    const amount = smootherstep(spread, delay, 1);
    group.position.copy(home).addScaledVector(offset, amount);
    group.rotation.set(rotate[0] * amount, rotate[1] * amount, rotate[2] * amount);
  }
}

window.revealDuration = length;
window.drawReveal = (time) => {
  const t = T.MathUtils.clamp(time, 0, length);
  const spread = t < 2.48 || t >= 4.18 ? fullShot(t, t >= 4.18) : macroShot(t);
  setAssembly(spread);
  const sweep = Math.sin(t / length * 2 * Math.PI);
  rim.position.x = 4.6 + sweep * 2.3;
  rim.intensity = 4.4 + sweep * .76;
  renderer.render(scene, camera);
  ctx.drawImage(canvas, 0, 0);
  return picture;
};
