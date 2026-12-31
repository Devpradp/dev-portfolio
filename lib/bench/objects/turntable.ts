/** The record player. */
import * as T from "three";
import { add, B, C, Lt, RB, rod } from "../kit";
import type { Kit } from "../kit";

export function buildTurntable({ mat, G, hit, ao }: Kit, toggle: () => void) {
  const { boards, M, tex, steel, iron, brass, black } = mat;
  const deck = hit(G(), "deck", "", toggle);
  add(deck, B(2.1, 0.34, 1.7), boards(0.42, 0.1, 0.12, 0.26, "#b08468", 0.8), 0, 0.2, 0);
  ao(deck, 2.7, 2.3, 1);
  add(deck, RB(2.02, 0.05, 1.62, 0.02), M("#1b1a19", 0.7), 0, 0.385, 0);
  for (const [x, z] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]]) add(deck, C(0.09, 0.1, 0.06), black, x, 0.03, z);

  const disc = G(-0.2, 0.42, 0, deck);
  add(disc, Lt([[0, 0], [0.72, 0], [0.74, 0.01], [0.74, 0.045], [0.72, 0.055], [0, 0.055]], 96), steel);
  add(disc, C(0.022, 0.022, 0.12, 16), steel, 0, 0.11, 0);
  const vinyl = tex(512, 512, (g, w) => {
    g.fillStyle = "#0d0d0e";
    g.fillRect(0, 0, w, w);
    for (let r = 90; r < 250; r += 3) {
      g.strokeStyle = r % 7 ? "#1d1d20" : "#333338";
      g.beginPath();
      g.arc(256, 256, r, 0, 7);
      g.stroke();
    }
    for (let i = 0; i < 2; i++) {
      const q = g.createConicGradient(0.6 + i * Math.PI, 256, 256);
      q.addColorStop(0, "#ffffff30");
      q.addColorStop(0.06, "#ffffff00");
      q.addColorStop(0.94, "#ffffff00");
      q.addColorStop(1, "#ffffff30");
      g.fillStyle = q;
      g.beginPath();
      g.arc(256, 256, 250, 0, 7);
      g.fill();
    }
    g.fillStyle = "#d9cdb2";
    g.beginPath();
    g.arc(256, 256, 82, 0, 7);
    g.fill();
    g.fillStyle = "#6f2119";
    g.beginPath();
    g.arc(256, 256, 82, 0, Math.PI);
    g.fill();
    g.fillStyle = "#111";
    g.beginPath();
    g.arc(256, 256, 8, 0, 7);
    g.fill();
  });
  add(disc, C(0.69, 0.69, 0.03, 64), M("#fff", 0.3, 0.1, { map: vinyl }), 0, 0.074, 0);

  const arm = G(0.78, 0.5, -0.55, deck);
  add(arm, Lt([[0, -0.1], [0.15, -0.1], [0.15, -0.05], [0.1, -0.03], [0.09, 0.1], [0.07, 0.13], [0, 0.13]], 40), steel);
  add(arm, C(0.075, 0.075, 0.14, 32), iron, 0, 0.1, -0.2, Math.PI / 2);
  rod(arm, [0, 0.1, 0], [0, 0.1, 1.0], 0.025, steel);
  add(arm, B(0.11, 0.07, 0.2), black, 0, 0.07, 1.04);
  add(deck, C(0.09, 0.09, 0.08), brass, 0.82, 0.43, 0.6);

  return { deck, disc: disc as T.Group, arm };
}
