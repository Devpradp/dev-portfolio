/** Short helpers for building the objects on the bench. */
import * as T from "three";
import type { Materials } from "./materials";

export type Vec3 = [number, number, number];

export const B = (x: number, y: number, z: number) => new T.BoxGeometry(x, y, z);
export const C = (top: number, bottom: number, h: number, n = 32, open = false) => new T.CylinderGeometry(top, bottom, h, n, 1, open);
export const Lt = (points: number[][], n = 64) => new T.LatheGeometry(points.map(([x, y]) => new T.Vector2(x, y)), n);

export function add<G extends T.BufferGeometry, M extends T.Material | T.Material[]>(
  parent: T.Object3D, geometry: G, material: M, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0,
) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function rod(parent: T.Object3D, a: Vec3, b: Vec3, r: number, material: T.Material) {
  const start = new T.Vector3(...a);
  const end = new T.Vector3(...b);
  const mesh = add(parent, C(r, r, start.distanceTo(end), 14), material);
  mesh.position.copy(start).lerp(end, 0.5);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize());
  return mesh;
}

export function ext(points: number[][] | T.Shape, depth: number, holes: T.Path[] = []) {
  const shape = points instanceof T.Shape ? points : new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  holes.forEach((h) => shape.holes.push(h));
  return new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 4, curveSegments: 24 });
}

/** A box with rounded edges. */
export function RB(x: number, y: number, z: number, q = 0.05) {
  const a = x / 2 - q;
  const b = y / 2 - q;
  const p = new T.Shape();
  p.moveTo(-a, -b);
  p.lineTo(a, -b);
  p.lineTo(a, b);
  p.lineTo(-a, b);
  p.closePath();
  const geometry = new T.ExtrudeGeometry(p, { depth: z - 2 * q, bevelEnabled: true, bevelSize: q, bevelThickness: q, bevelSegments: 4 });
  geometry.translate(0, 0, q - z / 2);
  return geometry;
}

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

export function createKit(scene: T.Scene, mat: Materials) {
  const hits: T.Object3D[] = [];
  /** Marks a group as something you can point at and click. */
  const hit = <O extends T.Object3D>(g: O, name: string, label: string, fn: () => void) => {
    g.userData = { name, label, fn, lift: 0 };
    hits.push(g);
    return g;
  };
  const G = (x = 0, y = 0, z = 0, parent: T.Object3D = scene) => group(parent, x, y, z);

  /** Contact shadow. Tools that lean back keep theirs flat on the shelf. */
  const ao = (parent: T.Object3D, w: number, d: number, k = 0, x = 0, z = 0, opacity = 0.75) => {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ map: mat.aoTextures[k], transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.008, z);
    mesh.raycast = () => {};
    const flat = parent.userData.flat as T.Object3D | undefined;
    if (flat) mesh.position.z += 0.22;
    (flat || parent).add(mesh);
  };

  /** The paper tag and string under a tool, the globe or the crate. */
  const paperTag = (parent: T.Object3D, text: string, extra: T.MeshStandardMaterialParameters = {}) =>
    add(
      parent,
      new T.PlaneGeometry(1.12, 0.507),
      mat.M("#b3a283", 0.9, 0, { map: mat.tagTexture(text), transparent: true, alphaTest: 0.5, side: T.DoubleSide, ...extra }),
      0, -0.42, 0,
    );

  return { scene, mat, hits, hit, G, ao, paperTag };
}

export type Kit = ReturnType<typeof createKit>;
