/** Wall, floor, workbench, shelf and the room's lights. */
import * as T from "three";
import { add, B, rod } from "../kit";
import type { Kit } from "../kit";

export function buildRoom({ scene, mat, G }: Kit) {
  const { boards, M, iron, handle } = mat;
  add(scene, new T.PlaneGeometry(24, 40), boards(3.4, 11.4, 0, 0, "#9a8f84", 0.62), 0, 5, -3.3, 0, 0, Math.PI / 2);
  add(scene, new T.PlaneGeometry(40, 30), M("#1a1512", 1), 0, -4.5, 8, -Math.PI / 2);
  const bench = G();
  const top = boards(2, 1.8, 0.06, 0.02, "#fff", 1.35);
  add(bench, B(14, 0.4, 1), top, 0, -0.2, 0);
  add(bench, B(14.1, 0.75, 0.06), boards(2, 0.2, 0.3, 0.262, "#fff", 1.1), 0, -0.75, 0.46);
  for (const x of [-6.4, 6.4]) add(bench, B(0.6, 4.2, 0.1), handle, x, -2.4, 0.42);

  /* shelf: the board must stay the first child, then the two brackets */
  const shelf = G(0, 2.35, -2.75);
  const board = add(shelf, B(11.6, 0.16, 1.05), boards(1.7, 0.115, 0.2, 0.255, "#fff", 1.15));
  for (const x of [-4.9, 4.9]) {
    add(shelf, B(0.1, 0.6, 0.1), iron, x, -0.36, -0.45);
    rod(shelf, [x, -0.6, -0.45], [x, -0.1, 0.35], 0.04, iron);
  }

  const hemi = new T.HemisphereLight("#9fb4d2", "#1d1712", 0.4);
  scene.add(hemi);
  const moon = new T.DirectionalLight("#7ea6e6", 0.5);
  moon.position.set(6, 9, 5);
  scene.add(moon);
  const spot = new T.SpotLight("#ffa42e", 190, 30, 1.18, 0.85, 1.6);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.bias = -0.0006;
  spot.shadow.normalBias = 0.03;
  spot.shadow.radius = 3.5;
  scene.add(spot, spot.target);
  const fill = new T.PointLight("#ffa638", 28, 30, 1.7);
  fill.position.set(1.8, 5.6, 3);
  scene.add(fill);

  return { bench, shelf, board, hemi, moon, spot, fill };
}
