/** The five tagged tools on the shelf: each one is a link. */
import * as T from "three";
import { add, B, C, ext, Lt, RB, rod } from "../kit";
import type { Kit } from "../kit";
import { labels, tips } from "@/content/bench";
import { links, type LinkId } from "@/content/profile";
import type { Fx } from "../sound";

export interface Tool {
  id: LinkId;
  /** Outer group that layout() positions. */
  g: T.Group;
  /** Inner group that lifts on hover. */
  b: T.Group;
  tag: T.Group;
  /** How far lifted, 0 to 1. */
  h: number;
  on: boolean;
  /** The crate stays on the ground and only nudges up. */
  pin?: boolean;
  tip: string;
  sound: Fx;
}

type ToolId = Exclude<LinkId, "spotify">;

/* how each tool rests: lean back, turn, sideways tilt */
const POSE: Record<ToolId, [number, number, number]> = {
  github: [-0.36, 0.12, 0.2],
  linkedin: [-0.42, -0.1, -0.24],
  twitter: [-0.34, 0.1, 0.13],
  resume: [-0.34, 0.1, -1.22],
  email: [0, -0.5, 0],
};

export function buildTools({ mat, G, ao, paperTag }: Kit, shelf: T.Group) {
  const { M, Ph, ph, tex, fonts, steel, steelV, steelS, iron, brass, handle, handleX } = mat;
  let blade!: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  let hook!: T.Mesh;

  const make: Record<ToolId, (g: T.Group) => void> = {
    github(g) {
      // hammer
      ao(g, 0.6, 0.6);
      add(g, Lt([[0, 0], [0.085, 0], [0.1, 0.03], [0.1, 0.3], [0.082, 0.55], [0.066, 0.9], [0.075, 1.2], [0.078, 1.4], [0, 1.4]], 40), handle).scale.z = 1.25;
      add(g, RB(0.32, 0.25, 0.25, 0.035), steel, 0, 1.42, 0);
      add(g, C(0.055, 0.055, 0.27), handle, 0, 1.43, 0);
      add(g, Lt([[0, 0], [0.15, 0], [0.165, 0.015], [0.165, 0.09], [0.14, 0.13], [0.095, 0.17], [0.095, 0.24], [0.12, 0.3], [0, 0.3]], 48), steel, -0.44, 1.42, 0, 0, 0, -Math.PI / 2);
      add(g, ext([[0, 0.11], [0.2, 0.1], [0.42, -0.02], [0.55, -0.2], [0.4, -0.1], [0.2, -0.08], [0, -0.11]], 0.16), steel, 0.13, 1.43, -0.08);
    },
    linkedin(g) {
      // wrench
      ao(g, 0.8, 0.4);
      const bevel = { depth: 0.09, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 4, curveSegments: 40 };
      const extrude = (shape: T.Shape, material: T.Material, x: number, y: number, z: number, rz = 0) =>
        add(g, new T.ExtrudeGeometry(shape, bevel), material, x, y, z, 0, 0, rz);
      const jaw = new T.Shape();
      const a = 0.62;
      jaw.absarc(0, 0, 0.32, Math.PI / 2 + a, Math.PI / 2 - a + Math.PI * 2, false);
      jaw.lineTo(0.15, 0.02);
      jaw.quadraticCurveTo(0, -0.07, -0.15, 0.02);
      extrude(jaw, steelV, 0, 1.42, -0.045, -0.26);
      const shaft = new T.Shape();
      shaft.moveTo(-0.1, 0.43);
      shaft.quadraticCurveTo(-0.075, 0.6, -0.085, 0.8);
      shaft.lineTo(-0.12, 1.2);
      shaft.lineTo(0.12, 1.2);
      shaft.lineTo(0.085, 0.8);
      shaft.quadraticCurveTo(0.075, 0.6, 0.1, 0.43);
      shaft.closePath();
      const slot = new T.Path();
      slot.moveTo(-0.035, 0.6);
      slot.lineTo(0.035, 0.6);
      slot.lineTo(0.05, 1.02);
      slot.lineTo(-0.05, 1.02);
      slot.closePath();
      shaft.holes.push(slot);
      extrude(shaft, steelV, 0, 0, -0.045);
      add(g, B(0.13, 0.46, 0.05), iron, 0, 0.81, 0);
      const eye = new T.Shape();
      eye.absarc(0, 0, 0.24, 0, Math.PI * 2);
      const hex = new T.Path();
      for (let i = 0; i <= 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        const d = i % 2 ? 0.115 : 0.142;
        hex[i ? "lineTo" : "moveTo"](Math.cos(t) * d, Math.sin(t) * d);
      }
      eye.holes.push(hex);
      extrude(eye, steelV, 0, 0.26, -0.045);
    },
    twitter(g) {
      // two crossed screwdrivers
      ([[0.42, "#a81f08", 0.05], [-0.42, "#1c1e21", -0.07]] as const).forEach(([q, color, z]) => {
        const d = G(-q * 0.95, 0.06, z, g);
        d.rotation.z = -q;
        const enamel = Ph(color, 0.3, 0.8);
        const grip = new T.Shape();
        for (let i = 0; i <= 60; i++) {
          const t = (i / 60) * Math.PI * 2;
          const r = 0.105 + 0.013 * Math.cos(t * 6);
          grip[i ? "lineTo" : "moveTo"](Math.cos(t) * r, Math.sin(t) * r);
        }
        add(d, new T.ExtrudeGeometry(grip, { depth: 0.36, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.04, bevelSegments: 5, curveSegments: 4 }), enamel, 0, 0.06, 0, -Math.PI / 2);
        add(d, Lt([[0, 0.44], [0.075, 0.46], [0.065, 0.55], [0.085, 0.6], [0.085, 0.63], [0.045, 0.65], [0, 0.65]], 32), enamel);
        add(d, C(0.034, 0.034, 0.8), steel, 0, 1, 0);
        add(d, ext([[-0.03, 0], [0.03, 0], [0.055, 0.09], [0.045, 0.18], [-0.045, 0.18], [-0.055, 0.09]], 0.01), steel, 0, 1.38, -0.005);
      });
      ao(g, 1.4, 0.5);
    },
    resume(g) {
      // saw
      ao(g, 0.8, 0.45, 0, 0.6);
      const teeth = [[-0.95, 0.12], [-0.95, 0.42], [0.55, 0.72], [0.55, 0.05]];
      for (let x = 0.5; x > -0.95; x -= 0.075) teeth.push([x, 0.05], [x - 0.037, 0]);
      add(g, ext(teeth, 0.02), steelS, 0, 0.05, 0);
      const grip = new T.Shape();
      grip.moveTo(0.42, 0);
      grip.bezierCurveTo(0.4, 0.3, 0.35, 0.6, 0.5, 0.85);
      grip.bezierCurveTo(0.75, 0.95, 1, 0.85, 1.05, 0.7);
      grip.bezierCurveTo(0.95, 0.5, 0.98, 0.3, 1.05, 0.05);
      grip.bezierCurveTo(0.9, -0.05, 0.6, -0.05, 0.42, 0);
      const hole = new T.Path();
      hole.absellipse(0.74, 0.42, 0.13, 0.24, 0, Math.PI * 2, false, 0);
      add(g, ext(grip, 0.12, [hole]), handleX, 0, 0.06, -0.05);
      for (const y of [0.25, 0.62]) add(g, C(0.035, 0.035, 0.16), brass, 0.53, y + 0.03, 0.01, Math.PI / 2);
    },
    email(g) {
      // tape measure
      const s = new T.Shape();
      s.moveTo(-0.42, 0);
      s.lineTo(0.42, 0);
      s.lineTo(0.42, 0.45);
      s.quadraticCurveTo(0.42, 0.85, 0, 0.85);
      s.quadraticCurveTo(-0.42, 0.85, -0.42, 0.45);
      ao(g, 1.3, 0.9, 1);
      add(g, ext(s, 0.36), M("#e0a010", 0.62, 0, { roughnessMap: ph("scratch", 1, 1) }), 0, 0.02, -0.18).material.roughness = 1.2;
      const band = add(g, ext(s, 0.14), M("#17181a", 0.8), 0, 0.02, -0.07);
      band.scale.set(1.05, 1.04, 1);
      add(g, C(0.29, 0.29, 0.05, 48), M("#141517", 0.7), 0, 0.44, 0.2, Math.PI / 2);
      const face = tex(256, 256, (c, w) => {
        c.fillStyle = "#22252a";
        c.fillRect(0, 0, w, w);
        c.fillStyle = "#e9e4d8";
        c.font = `600 76px ${fonts.body}`;
        c.textAlign = "center";
        c.translate(128, 128);
        c.rotate(-Math.PI / 2);
        c.fillText(labels.tapeLength, 0, 10);
      });
      add(g, C(0.25, 0.25, 0.02, 48), M("#fff", 0.5, 0, { map: face }), 0, 0.44, 0.225, Math.PI / 2);
      const bladeGeometry = new T.BoxGeometry(1, 0.014, 0.22);
      bladeGeometry.translate(0.5, 0, 0);
      const marks = tex(512, 112, (c, w, h) => {
        c.fillStyle = "#d9bd5c";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#1d1812";
        for (let i = 0; i < 20; i++) c.fillRect(i * 25.6, 0, 3, i % 10 ? (i % 5 ? 26 : 38) : h);
        c.font = `600 40px ${fonts.body}`;
        c.fillText("1", 12, 92);
        c.fillText("2", 268, 92);
      });
      marks.wrapS = T.RepeatWrapping;
      blade = add(g, bladeGeometry, M("#fff", 0.5, 0, { map: marks }), 0.4, 0.08, 0);
      hook = add(g, B(0.03, 0.14, 0.24), steel, 0.91, 0.04, 0);
    },
  };

  /** Draws the tape out as the email tool is hovered. */
  const pull = (q: number) => {
    const l = 0.51 + q * 1.05;
    blade.scale.x = l;
    blade.material.map!.repeat.x = l * 1.6;
    hook.position.x = 0.4 + l;
  };

  const tools: Tool[] = links
    .filter((link) => link.id !== "spotify")
    .map(({ id, label }) => {
      const toolId = id as ToolId;
      const g = G(0, 0.08, -0.05, shelf);
      const b = G(0, 0, 0, g);
      const lean = G(0, 0, 0, b);
      const [lx, ly, lz] = POSE[toolId];
      lean.userData.flat = g;
      make[toolId](lean);
      if (id === "resume") lean.scale.setScalar(0.88);
      lean.rotation.set(lx, ly, lz, "YXZ");
      lean.updateWorldMatrix(true, true);
      // stand it on the shelf, and push it back against the wall
      const bounds = new T.Box3().setFromObject(lean, true);
      lean.position.y = 2.43 - bounds.min.y;
      if (id !== "email") lean.position.z = -3.22 - bounds.min.z;
      const tag = G(0, -0.12, 0.6, g);
      paperTag(tag, label, { emissive: "#ecd9b0", emissiveIntensity: 0.02 });
      rod(tag, [0, -0.23, 0], [0, 0.06, -0.06], 0.012, M("#d8c39a"));
      return {
        id,
        g,
        b,
        tag,
        h: 0,
        on: false,
        tip: id === "email" ? tips.email : tips.open(label),
        sound: id === "email" ? "zip" : "clink",
      } as Tool;
    });

  return { tools, pull };
}
