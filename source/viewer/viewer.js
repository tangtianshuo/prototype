import * as T from "three";
import { createDrone } from "./drone.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const viewport = $("#viewport");
const canvas = $("#drone-canvas");
const frame = $(".viewer-frame");
const status = $("#viewer-status");
const readout = $("#part-readout");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const partInfo = {
  propulsion: ["Rotors & motors", "Four independent motor assemblies with removable two-blade rotors."],
  airframe: ["Airframe & battery", "The top shell and quick-release battery lift away from the central chassis."],
  flight: ["Flight controller", "The controller sits inside the central electronics bay."],
  imaging: ["Camera gimbal", "The camera and stabilizing bracket separate beneath the nose."],
};
let expanded = false;
let selected = "";
let live;

function setMode(to, kind = "") {
  expanded = to;
  selected = expanded ? kind : "";
  frame.dataset.view = expanded ? "exploded" : "assembled";
  for (const button of $$("[data-mode]")) {
    button.setAttribute("aria-pressed", String((button.dataset.mode === "exploded") === expanded));
  }
  for (const button of $$("[data-component]")) {
    button.setAttribute("aria-pressed", String(button.dataset.component === selected));
  }
  readout.hidden = !selected;
  if (selected) {
    const [name, description] = partInfo[selected];
    $("#part-title").textContent = name;
    $("#part-description").textContent = description;
    status.textContent = name + ". " + description;
  } else {
    status.textContent = expanded ? "Exploded view selected." : "Assembled view selected.";
  }
  live?.updateMode();
}

for (const button of $$("[data-mode]")) {
  button.addEventListener("click", () => setMode(button.dataset.mode === "exploded"));
}
for (const button of $$("[data-component]")) {
  button.addEventListener("click", () => {
    live?.resetView();
    setMode(true, button.dataset.component);
  });
}
if (location.hash === "#exploded") setMode(true);

function softboxEnvironment(renderer) {
  const studio = new T.Scene();
  studio.background = new T.Color(0x24304a);
  const panels = [
    { size:[8,5], at:[-4,6,4], color:[4.6,5.1,6.5] },
    { size:[7,3], at:[6,4,-4], color:[1.5,3.7,5.2] },
    { size:[3.5,4.3], at:[2,2,6], color:[2.9,3.1,3.4] },
    { size:[3,6], at:[-6,1,-2], color:[.78,1.7,2.6] },
    { size:[8,2], at:[.2,7,-2], color:[3.2,4.0,4.8] },
  ];
  for (const { size,at,color } of panels) {
    const lamp = new T.Mesh(new T.PlaneGeometry(...size), new T.MeshBasicMaterial({ color: new T.Color(...color), side: T.DoubleSide }));
    lamp.position.set(...at);
    lamp.lookAt(0,0,0);
    studio.add(lamp);
  }
  const generator = new T.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio, .055, .1, 30, { size: 128 });
  studio.traverse(object => {
    object.geometry?.dispose();
    object.material?.dispose();
  });
  generator.dispose();
  return environment;
}

function makeFloor() {
  const material = new T.ShaderMaterial({
    uniforms: { energy: { value:0 }, visibility: { value:1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform float energy;
      uniform float visibility;
      float grid(float scale) {
        vec2 pos = coord / scale;
        vec2 width = max(fwidth(pos),vec2(.0001));
        vec2 distanceToLine = abs(fract(pos-.5)-.5)/width;
        return 1.-smoothstep(.07,1.2,min(distanceToLine.x,distanceToLine.y));
      }
      float ring(float radius, float dist) {
        return 1.-smoothstep(.018,.018+fwidth(dist)*1.4,abs(dist-radius));
      }
      void main() {
        float dist = length(coord);
        float angle = atan(coord.y,coord.x);
        float mask = exp(-dist*dist*.061);
        float stripes = grid(.5)*.105 + grid(2.)*.10;
        float marks = ring(2.73,dist)*.28 + ring(3.2,dist)*(.25+.13*cos(2.*angle+.4))
          + ring(3.38,dist)*.16;
        float ticks = step(.88,cos(angle*72.))*(smoothstep(3.24,3.27,dist)-smoothstep(3.32,3.35,dist))*.38;
        float pulse = ring(2.9 + (1.-energy)*1.85,dist)*energy*.6;
        float contact = exp(-dot(coord*vec2(.49,.86),coord*vec2(.49,.86)))*.55;
        float lines = (stripes+marks+ticks+pulse)*mask;
        vec3 rgb = mix(vec3(.014,.024,.041),vec3(.72,.53,.27),lines/(lines+contact+.05));
        gl_FragColor = vec4(rgb,visibility*clamp(lines+contact,0.,.72));
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(25,25),material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -1.88;
  return mesh;
}

function makeAssemblyLines(count) {
  const geometry = new T.BufferGeometry();
  const coordinates = new T.BufferAttribute(new Float32Array(count*6),3);
  coordinates.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("position",coordinates);
  const material = new T.LineBasicMaterial({ color:0xe1b76b, transparent:true, opacity:0, depthWrite:false });
  const lines = new T.LineSegments(geometry,material);
  lines.frustumCulled = false;
  lines.visible = false;
  return lines;
}

function createViewer(renderer) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38,1,.1,60);
  const focus = new T.Vector3();
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.23;
  const environment = softboxEnvironment(renderer);
  scene.environment = environment.texture;
  scene.environmentIntensity = 1.08;
  scene.add(new T.HemisphereLight(0xcbdfff,0x283252,1.16));
  function light(color,intensity,at) {
    const result = new T.DirectionalLight(color,intensity);
    result.position.set(...at);
    scene.add(result);
    return result;
  }
  light(0xe6efff,3.5,[-3,6,5]);
  light(0x77d9ff,2.9,[5,3,-6]);
  light(0xb7d2e6,1.4,[1,1,6]);
  const floor = makeFloor();
  scene.add(floor);
  const drone = createDrone();
  scene.add(drone.root);
  const lines = makeAssemblyLines(drone.sections.length);
  drone.root.add(lines);

  const home = { yaw:.40, pitch:.51, zoom:1 };
  const goal = { ...home };
  const view = { ...home };
  const drag = new Map();
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  const projected = new T.Vector3();
  const selectionDot = document.createElement("span");
  selectionDot.className = "selection-dot";
  selectionDot.setAttribute("aria-hidden","true");
  selectionDot.hidden = true;
  viewport.append(selectionDot);

  let width = 1, height = 1;
  let explosion = 0;
  let allowed = true;
  let inView = true;
  let frameId = 0;
  let lastFrame = 0;
  let hover = null;
  let gesture = null;
  let pinchDistance = 0;
  const clamp = T.MathUtils.clamp;
  const smooth = (a,b,speed,dt) => {
    if (motion.matches || Math.abs(a-b)<.001) return b;
    return T.MathUtils.damp(a,b,speed,dt);
  };
  const phase = (t,a,b) => clamp((t-a)/(b-a),0,1);
  const easeInOut = x => x*x*(3-2*x);

  function requestDraw() {
    if (!frameId && allowed && inView && !document.hidden) frameId = requestAnimationFrame(draw);
  }

  function resize() {
    width = Math.max(1,viewport.clientWidth);
    height = Math.max(1,viewport.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
    renderer.setSize(width, height, false);
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
    requestDraw();
  }

  function relocateCamera() {
    const aspect = width/height;
    const base = Math.max(8.1, 11.3/aspect);
    const spread = Math.max(11.0, 15.1/aspect);
    const distance = T.MathUtils.lerp(base,spread,explosion) / view.zoom;
    const horizontal = Math.cos(view.pitch)*distance;
    focus.set(0,.03-explosion*.13,.03);
    camera.position.set(
      focus.x + Math.sin(view.yaw)*horizontal,
      focus.y + Math.sin(view.pitch)*distance,
      focus.z + Math.cos(view.yaw)*horizontal,
    );
    camera.lookAt(focus);
    camera.updateMatrixWorld();
  }

  function applyExplosion() {
    const position = lines.geometry.attributes.position;
    let i = 0;
    for (const { group, home:rest, offset, rotate, delay } of drone.sections) {
      const value = easeInOut(phase(explosion,delay,1));
      group.position.copy(rest).addScaledVector(offset,value);
      group.rotation.set(rotate[0]*value,rotate[1]*value,rotate[2]*value);
      position.setXYZ(i++,rest.x,rest.y,rest.z);
      position.setXYZ(i++,group.position.x,group.position.y,group.position.z);
    }
    position.needsUpdate = true;
    lines.visible = explosion>.035;
    lines.material.opacity = .32*phase(explosion,.22,1);
  }

  function projectedPoint(anchor) {
    anchor.getWorldPosition(projected).project(camera);
    return { x:(.5+.5*projected.x)*width, y:(.5-.5*projected.y)*height, visible:projected.z<1 };
  }

  function updateLabels() {
    if (selected && expanded) {
      const {x,y,visible} = projectedPoint(drone.anchors[selected]);
      selectionDot.hidden = !visible || x<10 || y<10 || x>width-10 || y>height-10 || explosion<.15;
      selectionDot.style.transform = `translate(${x}px,${y}px)`;
    } else {
      selectionDot.hidden = true;
    }
  }

  function draw(now) {
    frameId = 0;
    const dt = lastFrame ? Math.min((now-lastFrame)/1000,.042) : 1/60;
    lastFrame = now;
    view.yaw = smooth(view.yaw,goal.yaw,14,dt);
    view.pitch = smooth(view.pitch,goal.pitch,14,dt);
    view.zoom = smooth(view.zoom,goal.zoom,13,dt);
    const target = expanded ? 1 : 0;
    explosion = smooth(explosion,target,expanded?5.65:7.7,dt);
    relocateCamera();
    applyExplosion();
    scene.updateMatrixWorld(true);
    renderer.render(scene,camera);
    updateLabels();
    if (hover && !drag.size) canvas.classList.toggle("is-hot",Boolean(hitTest(hover.x,hover.y)));
    if (explosion!==target || view.yaw!==goal.yaw || view.pitch!==goal.pitch || view.zoom!==goal.zoom) requestDraw();
  }

  function resetView() {
    goal.yaw += Math.atan2(Math.sin(home.yaw-goal.yaw),Math.cos(home.yaw-goal.yaw));
    goal.pitch = home.pitch;
    goal.zoom = home.zoom;
    requestDraw();
  }

  function zoom(factor) {
    goal.zoom = clamp(goal.zoom*factor,.68,2.1);
    requestDraw();
  }

  function hitTest(clientX,clientY) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set((clientX-bounds.left)/bounds.width*2-1,1-(clientY-bounds.top)/bounds.height*2);
    ray.setFromCamera(pointer,camera);
    return ray.intersectObjects(drone.sections.map(({group}) => group),true)[0]?.object;
  }

  function clicked(event) {
    const hit = hitTest(event.clientX,event.clientY);
    if (!hit) return;
    if (!expanded) {
      setMode(true);
      return;
    }
    let object = hit;
    while (object && object.parent!==drone.root) object = object.parent;
    const part = drone.sections.find(({group}) => group===object);
    if (part) setMode(true, part.kind);
  }

  function orbit(dx,dy) {
    goal.yaw -= dx*.0076;
    goal.pitch = clamp(goal.pitch+dy*.0076,-1.42,1.42);
    requestDraw();
  }

  function pinch() {
    const [a,b] = drag.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  }

  canvas.addEventListener("pointerdown",event => {
    if (drag.size >= 2 || (event.button!==0 && event.pointerType==="mouse")) return;
    if (!drag.size) gesture = { x:event.clientX,y:event.clientY,moved:false };
    drag.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (drag.size===2) {
      pinchDistance = pinch();
      gesture.moved = true;
    }
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add("is-dragging");
    viewport.classList.add("has-pointer-focus");
    viewport.focus({ preventScroll:true });
    requestDraw();
  });

  canvas.addEventListener("pointermove",event => {
    const prior = drag.get(event.pointerId);
    const x=event.clientX, y=event.clientY;
    if (!prior) {
      if (event.pointerType==="mouse") {
        hover = {x,y};
        requestDraw();
      }
      return;
    }
    drag.set(event.pointerId,{x,y});
    if (drag.size>1) {
      const distance = pinch();
      if (pinchDistance>0) zoom(distance/pinchDistance);
      pinchDistance = distance;
      return;
    }
    if (!gesture.moved && Math.hypot(x-gesture.x,y-gesture.y)<5) return;
    gesture.moved = true;
    orbit(x-prior.x,y-prior.y);
  });

  function finishPointer(event) {
    if (!drag.delete(event.pointerId)) return;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (drag.size) {
      pinchDistance = drag.size>1 ? pinch() : 0;
      return;
    }
    canvas.classList.remove("is-dragging");
    if (event.type==="pointerup" && gesture && !gesture.moved) clicked(event);
    gesture = null;
    requestDraw();
  }
  canvas.addEventListener("pointerup",finishPointer);
  canvas.addEventListener("pointercancel",finishPointer);
  canvas.addEventListener("lostpointercapture",finishPointer);
  canvas.addEventListener("pointerleave",() => {
    hover = null;
    canvas.classList.remove("is-hot");
  });
  canvas.addEventListener("wheel",event => {
    if (document.activeElement !== viewport && !event.ctrlKey) return;
    event.preventDefault();
    zoom(Math.exp(-clamp(event.deltaY*(event.deltaMode===1?14:1),-125,125)*.002));
  }, { passive:false });

  viewport.addEventListener("blur",() => viewport.classList.remove("has-pointer-focus"));
  viewport.addEventListener("keydown",event => {
    if (event.target!==viewport) return;
    viewport.classList.remove("has-pointer-focus");
    const operations = {
      ArrowLeft: () => orbit(21,0), ArrowRight: () => orbit(-21,0),
      ArrowUp: () => orbit(0,21), ArrowDown: () => orbit(0,-21),
      "+": () => zoom(1.18), "=": () => zoom(1.18), "-": () => zoom(1/1.18),
      Home: resetView, Enter: () => setMode(!expanded), " ": () => setMode(!expanded),
    };
    if (!operations[event.key]) return;
    event.preventDefault();
    operations[event.key]();
  });

  $("#orbit-left").addEventListener("click", () => orbit(24, 0));
  $("#orbit-right").addEventListener("click", () => orbit(-24, 0));
  $("#zoom-in").addEventListener("click", () => zoom(1.17));
  $("#zoom-out").addEventListener("click", () => zoom(1/1.17));
  $("#reset-view").addEventListener("click", resetView);

  new ResizeObserver(resize).observe(viewport);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) requestDraw();
    else if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }, { rootMargin: "160px" }).observe(viewport);
  document.addEventListener("visibilitychange", requestDraw);
  motion.addEventListener("change", requestDraw);
  canvas.addEventListener("webglcontextlost", () => {
    allowed = false;
    cancelAnimationFrame(frameId);
    live = undefined;
    showFallback();
  });
  resize();
  viewport.tabIndex = 0;
  document.documentElement.dataset.graphics = "ready";
  return {
    resetView,
    updateMode() {
      if (expanded && goal.zoom > 1.13) goal.zoom = 1.13;
      requestDraw();
    },
  };
}

function showFallback() {
  document.documentElement.dataset.graphics = "fallback";
  viewport.removeAttribute("tabindex");
  viewport.setAttribute("aria-label", "Static STRATA X1 preview");
}

function initialize() {
  try {
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    if (context) {
      live = createViewer(new T.WebGLRenderer({ canvas, context, alpha:true, antialias:true }));
      return;
    }
  } catch (error) {
    console.warn("STRATA X1 3D initialization failed", error);
  }
  showFallback();
}

const loadViewer = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  loadViewer.disconnect();
  initialize();
}, { rootMargin: "300px" });
loadViewer.observe(viewport);
