// The 3D model in an item's popup: turns by itself until it is dragged. Loaded only when a popup opens, because three.js is the biggest file here.
import {
  BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, LinearSRGBColorSpace, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import type { Item } from './catalogue.ts';

/** Base64: `p` positions (Int16), `i` triangles (Uint16), `c` a colour for each point (Uint8) */
type Model = { p: string; i: string; c: string };

const TAPE_COLOUR: Record<string, number> = {
  Austin: 0xd4572a, Tom: 0x2a7a73, Archibald: 0xe2a92f, 'Old tape': 0x8a6a45, Audiobook: 0x7a4f9a, Music: 0x2f3b45,
};

const bytes = (s: string) => Uint8Array.from(atob(s), c => c.codePointAt(0)!).buffer;
/** The colours were picked on an older three.js, which took them as they are */
const colour = (hex: number) => new Color().setHex(hex, LinearSRGBColorSpace);
/** Same for the strength of a light, which was worth π times more */
const strength = (n: number) => n * Math.PI;

async function loadMesh(item: Item) {
  const tape = item.type === 'tape', reply = await fetch(`models/${tape ? 'SM_MixTape_01' : item.id}.json`);
  if (!reply.ok) throw new Error(`No model for ${item.id}`);
  const model: Model = await reply.json(), shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(Float32Array.from(new Int16Array(bytes(model.p)), v => v / 32000), 3));
  shape.setIndex(new BufferAttribute(new Uint16Array(bytes(model.i)), 1));
  shape.computeVertexNormals();
  if (tape) {
    const tint = colour(TAPE_COLOUR[item.kind.replace(' tape', '')] ?? TAPE_COLOUR.Music);
    return new Mesh(shape, new MeshStandardMaterial({ color: tint, roughness: 0.55, metalness: 0.05, side: DoubleSide }));
  }
  shape.setAttribute('color', new BufferAttribute(Float32Array.from(new Uint8Array(bytes(model.c)), v => (v / 255) ** 2.2), 3));
  return new Mesh(shape, new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.02, side: DoubleSide }));
}

/** Puts the item's model in `box`, and gives back what takes it out again */
export async function show(item: Item, box: HTMLElement) {
  const mesh = await loadMesh(item), renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  box.prepend(renderer.domElement);

  const scene = new Scene(), camera = new PerspectiveCamera(32, 1, 0.01, 20), model = new Group();
  camera.position.set(0, 0.35, 2.6);
  camera.lookAt(0, 0, 0);
  const sun = new DirectionalLight(colour(0xffffff), strength(0.9)), rim = new DirectionalLight(colour(0xffe0c0), strength(0.35));
  sun.position.set(2, 3, 2);
  rim.position.set(-2, 1, -2);
  model.add(mesh);
  model.rotation.set(-0.25, 0.6, 0);
  scene.add(new HemisphereLight(colour(0xfff6e5), colour(0x3a4a48), strength(0.95)), sun, rim, model);

  let drag: { x: number; y: number; rx: number; ry: number } | null = null;
  let spin = !matchMedia('(prefers-reduced-motion: reduce)').matches, frame = 0;
  const off = new AbortController(), { signal } = off;
  const size = () => {
    renderer.setSize(box.clientWidth, box.clientHeight, false);
    camera.aspect = box.clientWidth / box.clientHeight;
    camera.updateProjectionMatrix();
  };
  const drop = () => {
    drag = null;
    box.style.cursor = '';
  };
  box.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, rx: model.rotation.x, ry: model.rotation.y };
    box.setPointerCapture(e.pointerId);
    spin = false;
    box.style.cursor = 'grabbing';
  }, { signal });
  box.addEventListener('pointermove', e => {
    if (!drag) return;
    model.rotation.y = drag.ry + (e.clientX - drag.x) * 0.01;
    model.rotation.x = Math.max(-1.2, Math.min(1.2, drag.rx + (e.clientY - drag.y) * 0.01));
  }, { signal });
  box.addEventListener('pointerup', drop, { signal });
  box.addEventListener('pointercancel', drop, { signal });
  addEventListener('resize', size, { signal });

  const tick = () => {
    if (spin) model.rotation.y += 0.006;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  };
  size();
  tick();

  return () => {
    cancelAnimationFrame(frame);
    off.abort();
    drop();
    mesh.geometry.dispose();
    mesh.material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
