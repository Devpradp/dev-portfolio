/** The crate of records: the Spotify link. */
import * as T from "three";
import { add, B, rod } from "../kit";
import type { Kit } from "../kit";
import { tips } from "@/content/bench";
import { links } from "@/content/profile";
import type { Tool } from "./tools";

export function buildCrate({ mat, G, ao, paperTag }: Kit): Tool {
  const { boards, M, tex, ph, fibre, rnd, images } = mat;
  const { label } = links.find((l) => l.id === "spotify")!;
  const g = G();
  const b = G(0, 0, 0, g);
  const slat = boards(0.3, 0.1, 0.1, 0.262, "#fff", 1);
  const w = 1.3;
  const d = 0.92;
  for (const y of [0.17, 0.47]) for (const z of [-d / 2, d / 2]) add(g, B(w, 0.24, 0.04), slat, 0, y, z);
  for (const y of [0.17, 0.47]) for (const x of [-w / 2 + 0.02, w / 2 - 0.02]) add(g, B(0.04, 0.24, d - 0.04), slat, x, y, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, B(0.07, 0.58, 0.07), slat, x * (w / 2 - 0.075), 0.31, z * (d / 2 - 0.055));
  add(g, B(w - 0.04, 0.03, d - 0.04), slat, 0, 0.05, 0);
  ao(g, 1.9, 1.5, 1);

  const sleeves = ["#5d2a22", "#d0c4aa", "#26343f", "#8a6a2f", "#1c1b1a", "#6b7a62", "#a8522c", "#3b2f45", "#c9b48a", "#20403c", "#7d3a35", "#b8b0a0", "#2b2a2c", "#94743c"];
  sleeves.forEach((color, i) => {
    const z = -0.36 + i * 0.05;
    const o = add(g, B(1.1, 1.08, 0.026), M(color, 0.75), (rnd() - 0.5) * 0.05, 0.6, z);
    o.rotation.set(-0.13 + rnd() * 0.05, 0, (rnd() - 0.5) * 0.03);
    o.position.y += rnd() * 0.03;
  });

  // a plain sleeve, painted in case the cover art doesn't load
  const plain = tex(512, 512, (c, size) => {
    c.fillStyle = "#b5482a";
    c.fillRect(0, 0, size, size);
    c.fillStyle = "#e3cfa2";
    c.beginPath();
    c.arc(256, 300, 150, 0, 7);
    c.fill();
    c.fillStyle = "#1d2a33";
    for (let i = 0; i < 6; i++) c.fillRect(0, 300 + i * 36, size, 10 + i * 4);
    fibre(c, size, size, 0.3);
  });
  const cover = M("#fff", 0.7, 0, { map: images.cover.naturalWidth ? ph("cover", 1, 1, 0, 0, true) : plain });
  if (cover.map) cover.map.wrapS = cover.map.wrapT = T.ClampToEdgeWrapping;
  const edge = M("#8d3a22");
  const front = add(b, B(1.1, 1.08, 0.026), [edge, edge, edge, edge, cover, cover], 0.01, 0.61, 0.35);
  front.rotation.x = -0.1;

  const t = G(0, 0.62, d / 2 + 0.03, g);
  t.rotation.z = 0.04;
  paperTag(t, label).position.set(0, -0.3, 0.004);
  rod(t, [0, -0.13, 0.004], [0, 0.03, -0.02], 0.01, M("#d8c39a"));

  return { id: "spotify", g, b, tag: G(0, 0, 0, g), h: 0, on: false, pin: true, tip: tips.open(label), sound: "paper" };
}
