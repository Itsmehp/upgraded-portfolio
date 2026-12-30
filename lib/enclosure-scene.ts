import * as THREE from "three/webgpu";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { type Config, solve } from "./enclosure.ts";

export type Dimension = "width" | "depth" | "height";
type LabelMap = Record<Dimension, HTMLElement | null>;

const MAX_YAW = 0.95;
const palette = {
  light: { wall: 0xf4faf8, grout: "#bcd3cb", tray: 0xffffff, glass: 0x9fd8c6, edge: 0x0b7a62, line: 0x0a2b26 },
  dark: { wall: 0x1b5548, grout: "#0c352c", tray: 0x2a6a5b, glass: 0x9fe8d2, edge: 0x7fe6cb, line: 0xe4f1ec },
};

/** One 600 by 300 mm tile, repeated across the walls so the room has a readable scale. */
function tileTexture(grout: string) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 256, 128);
  g.strokeStyle = grout;
  g.lineWidth = 4;
  g.strokeRect(0, 0, 256, 128);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export async function createEnclosureScene(host: HTMLElement, labels: LabelMap, first: Config, dark: boolean) {
  const renderer = new THREE.WebGPURenderer({ alpha: true, antialias: true });
  await renderer.init();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.65;
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(2.5, 5, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 3, bottom: -2 });
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x88b5a6, 0.7));

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const boxEdges = new THREE.EdgesGeometry(box);
  const plane = new THREE.PlaneGeometry(1, 1);
  const materials = {
    wall: [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ roughness: 0.45 })),
    tray: new THREE.MeshStandardMaterial({ roughness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.17, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.6, depthWrite: false }),
    edge: new THREE.LineBasicMaterial({ transparent: true, opacity: 0.85 }),
    line: new THREE.LineBasicMaterial(),
    brass: new THREE.MeshStandardMaterial({ color: 0xcaa463, metalness: 1, roughness: 0.32 }),
  };

  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, shadow = true) => {
    const m = new THREE.Mesh(geometry, material);
    m.castShadow = shadow;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const [back, left, right] = materials.wall.map((m) => mesh(plane, m, false));
  left.rotation.y = Math.PI / 2;
  right.rotation.y = -Math.PI / 2;
  const tray = mesh(box, materials.tray);
  const riser = mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.1, 16), materials.brass);
  const head = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.014, 48), materials.brass);
  const arm = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.3, 16), materials.brass);
  arm.rotation.x = Math.PI / 2;

  const pane = () => {
    const group = new THREE.Group();
    const glass = new THREE.Mesh(box, materials.glass);
    const outline = new THREE.LineSegments(boxEdges, materials.edge);
    group.add(glass, outline);
    scene.add(group);
    return { group, set(w: number, h: number) {
      for (const o of [glass, outline]) {
        o.scale.set(Math.max(w, 0.001), h, 0.008);
        o.position.set(w / 2, h / 2, 0);
      }
    } };
  };
  const door = pane();
  const fixed = pane();
  const sideRight = pane();
  const sideLeft = pane();
  sideRight.group.rotation.y = sideLeft.group.rotation.y = Math.PI / 2;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.32, 16), materials.brass);
  const hinges = [0, 1, 2].map(() => new THREE.Mesh(box, materials.brass));
  hinges.forEach((h) => h.scale.set(0.055, 0.09, 0.03));
  door.group.add(handle, ...hinges);

  const rulers = new THREE.LineSegments(new THREE.BufferGeometry(), materials.line);
  rulers.frustumCulled = false;
  const rulerPoints = new THREE.BufferAttribute(new Float32Array(18 * 3), 3);
  rulers.geometry.setAttribute("position", rulerPoints);
  scene.add(rulers);

  // Animated values ease towards their targets; nothing renders once they settle.
  let config = first;
  const target = { width: 0, depth: 0, height: 0, door: 0, left: 0, right: 0, rightGlass: 0, leftGlass: 0, yaw: -0.5 };
  const now = { ...target };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let size = { w: 1, h: 1 };
  let disposed = false;
  let textures: THREE.Texture[] = [];

  function retarget() {
    const s = solve(config);
    Object.assign(target, {
      width: config.width / 1000,
      depth: config.depth / 1000,
      height: config.height / 1000,
      door: s.door / 1000,
      left: config.style === "cabin" ? 0 : 1,
      right: config.style === "alcove" ? 1 : 0,
      rightGlass: config.style === "alcove" ? 0 : 1,
      leftGlass: config.style === "cabin" ? 1 : 0,
    });
    hinges[2].visible = s.hinges === 3;
  }

  const v = new THREE.Vector3();
  function place(name: Dimension, x: number, y: number, z: number) {
    const el = labels[name];
    if (!el) return;
    v.set(x, y, z).project(camera);
    el.style.transform = `translate(${((v.x + 1) / 2) * size.w}px, ${((1 - v.y) / 2) * size.h}px) translate(-50%, -50%)`;
  }

  function layout() {
    const { width: w, depth: d, height: h } = now;
    const wallTop = h + 0.25;
    const front = d / 2;
    back.position.set(0, wallTop / 2, -front);
    back.scale.set(w, wallTop, 1);
    left.position.set(-w / 2, wallTop / 2, 0);
    left.scale.set(d, wallTop, 1);
    right.position.set(w / 2, wallTop / 2, 0);
    right.scale.set(d, wallTop, 1);
    left.visible = now.left > 0.5;
    right.visible = now.right > 0.5;
    [w, d, d].forEach((across, i) => textures[i]?.repeat.set(across / 0.6, wallTop / 0.3));
    tray.scale.set(w + 0.03, 0.05, d + 0.03);
    tray.position.set(0, -0.026, 0);

    door.set(now.door, h);
    door.group.position.set(-w / 2, 0, front);
    door.group.rotation.y = -0.42;
    handle.position.set(now.door - 0.07, h * 0.5, 0.03);
    [0.25, h - 0.25, h / 2].forEach((y, i) => hinges[i].position.set(0.028, y, 0));
    const rest = w - now.door;
    fixed.group.visible = rest > 0.02;
    fixed.set(rest, h);
    fixed.group.position.set(-w / 2 + now.door, 0, front);
    for (const [side, x, on] of [[sideRight, w / 2, now.rightGlass], [sideLeft, -w / 2, now.leftGlass]] as const) {
      side.group.visible = on > 0.02;
      side.set(d, h * on);
      side.group.position.set(x, 0, front);
    }
    const pipe = Math.min(2.05, wallTop - 0.12);
    riser.position.set(0, pipe - 0.55, -front + 0.06);
    arm.position.set(0, pipe, -front + 0.2);
    head.position.set(0, pipe - 0.02, -front + 0.35);

    const t = 0.04;
    const x1 = w / 2 + 0.16;
    const z1 = front + 0.24;
    const y = -0.05;
    rulerPoints.set([
      -w / 2, y, z1, w / 2, y, z1, -w / 2, y, z1 - t, -w / 2, y, z1 + t, w / 2, y, z1 - t, w / 2, y, z1 + t,
      x1, y, -front, x1, y, front, x1 - t, y, -front, x1 + t, y, -front, x1 - t, y, front, x1 + t, y, front,
      x1, 0, -front, x1, h, -front, x1 - t, 0, -front, x1 + t, 0, -front, x1 - t, h, -front, x1 + t, h, -front,
    ]);
    rulerPoints.needsUpdate = true;

    const aspect = size.w / size.h;
    const span = Math.max(2.6, 2.6 / aspect);
    const distance = span / 2 / Math.tan((camera.fov * Math.PI) / 360) + 0.9;
    camera.aspect = aspect;
    camera.position.set(Math.sin(-now.yaw) * distance, 2.35, Math.cos(now.yaw) * distance);
    camera.lookAt(0.08, 1.05, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    place("width", 0, y, z1 + 0.12);
    place("depth", x1 + 0.14, y, 0.05);
    place("height", x1 + 0.12, h / 2, -front);
  }

  let previous = 0;
  function frame(time: number) {
    const dt = Math.min(0.05, (time - previous) / 1000 || 0.016);
    previous = time;
    const ease = still.matches ? 1 : 1 - Math.exp(-11 * dt);
    let moving = false;
    for (const key of Object.keys(target) as (keyof typeof target)[]) {
      const gap = target[key] - now[key];
      if (Math.abs(gap) < 0.0004) now[key] = target[key];
      else {
        now[key] += gap * ease;
        moving = true;
      }
    }
    layout();
    renderer.render(scene, camera);
    if (!moving) {
      renderer.setAnimationLoop(null);
      previous = 0;
    }
  }
  const wake = () => {
    if (!disposed) renderer.setAnimationLoop(frame);
  };

  function setTheme(isDark: boolean) {
    const p = isDark ? palette.dark : palette.light;
    textures.forEach((t) => t.dispose());
    textures = materials.wall.map((m) => {
      const t = tileTexture(p.grout);
      m.map = t;
      m.color.set(p.wall);
      m.needsUpdate = true;
      return t;
    });
    materials.tray.color.set(p.tray);
    materials.glass.color.set(p.glass);
    materials.edge.color.set(p.edge);
    materials.line.color.set(p.line);
    wake();
  }

  const resize = new ResizeObserver(() => {
    size = { w: host.clientWidth || 1, h: host.clientHeight || 1 };
    renderer.setSize(size.w, size.h);
    wake();
  });
  resize.observe(host);

  let grab: { x: number; yaw: number } | null = null;
  const clampYaw = (yaw: number) => Math.max(-MAX_YAW, Math.min(config.style === "cabin" ? MAX_YAW : 0.1, yaw));
  const down = (e: PointerEvent) => {
    grab = { x: e.clientX, yaw: target.yaw };
    canvas.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent) => {
    if (!grab) return;
    target.yaw = clampYaw(grab.yaw + (e.clientX - grab.x) * 0.006);
    wake();
  };
  const release = () => (grab = null);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", drag);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  retarget();
  Object.assign(now, target);
  setTheme(dark);

  return {
    setTheme,
    update(next: Config) {
      config = next;
      target.yaw = clampYaw(target.yaw);
      retarget();
      wake();
    },
    dispose() {
      disposed = true;
      resize.disconnect();
      renderer.setAnimationLoop(null);
      textures.forEach((t) => t.dispose());
      environment.dispose();
      pmrem.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) o.geometry.dispose();
      });
      [...materials.wall, materials.tray, materials.glass, materials.edge, materials.line, materials.brass].forEach((m) => m.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
