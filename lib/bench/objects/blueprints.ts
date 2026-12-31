/** The four sheets lying on the bench, with their line art. */
import * as T from "three";
import { add, B } from "../kit";
import type { Kit } from "../kit";
import { sheets as SHEETS, sheetNumber, titleBlock, type SheetId } from "@/content/sheets";
import { jobShortNames, tips } from "@/content/bench";
import { profile } from "@/content/profile";

export const SHEET_W = 3.3;
export const SHEET_H = 2.3;

type Art = (g: CanvasRenderingContext2D, glow: boolean) => void;

export function buildBlueprints({ mat, G, hit }: Kit, open: (id: SheetId) => void) {
  const { rnd, tex, fibre, M, fonts, images } = mat;

  const dim = (g: CanvasRenderingContext2D, x: number, y: number, x2: number) => {
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y);
    for (const q of [x, x2]) {
      g.moveTo(q, y - 20);
      g.lineTo(q, y + 20);
    }
    g.stroke();
    g.lineWidth = 7;
  };

  const art: Record<SheetId, Art> = {
    about(g) {
      g.save();
      g.translate(700, 330);
      g.strokeRect(200, 0, 240, 70);
      g.strokeRect(0, 70, 640, 460);
      for (let i = 0; i < 3; i++) {
        g.strokeRect(34, 150 + i * 122, 572, 100);
        g.strokeRect(270, 168 + i * 122, 100, 20);
      }
      g.restore();
      dim(g, 700, 905, 1340);
    },
    experience(g) {
      // Oldest first, stepping down and to the right.
      ([[300, jobShortNames[0]], [640, jobShortNames[1]], [930, jobShortNames[2]]] as const).forEach(([x, name], i) => {
        const y = 470 + i * 130;
        g.strokeRect(x, y, 430 - (i ? 60 : 0), 82);
        g.font = `54px ${fonts.hand}`;
        g.fillText(name, x + 22, y + 59);
      });
      g.beginPath();
      g.moveTo(180, 880);
      g.lineTo(1350, 880);
      for (let i = 0; i < 10; i++) {
        g.moveTo(200 + i * 125, 880);
        g.lineTo(200 + i * 125, i % 5 ? 862 : 842);
      }
      g.stroke();
    },
    projects(g, glow) {
      g.save();
      g.translate(420, 600);
      g.rotate(-0.18);
      g.strokeRect(-190, -80, 330, 160);
      g.strokeRect(140, -55, 60, 110);
      g.beginPath();
      g.arc(170, 0, 30, 0, 7);
      g.moveTo(-60, 80);
      g.lineTo(-60, 190);
      g.lineTo(-190, 190);
      g.stroke();
      g.restore();
      for (let i = 2; i >= 0; i--) {
        g.fillStyle = glow ? "#000" : "#0c3399";
        g.fillRect(900 + i * 46, 470 - i * 46, 390, 260);
        g.strokeRect(900 + i * 46, 470 - i * 46, 390, 260);
      }
      [90, 150, 110, 200].forEach((h, i) => g.strokeRect(950 + i * 76, 700 - h, 46, h));
      dim(g, 230, 860, 640);
      dim(g, 900, 860, 1290);
    },
    blog(g) {
      g.setLineDash([22, 16]);
      g.strokeRect(300, 430, 620, 430);
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(360, 520 + i * 75);
        g.lineTo(i === 3 ? 600 : 860, 520 + i * 75);
        g.stroke();
      }
      g.setLineDash([]);
      g.save();
      g.translate(1120, 620);
      g.rotate(0.7);
      g.strokeRect(-38, -240, 76, 380);
      g.beginPath();
      g.moveTo(-38, 140);
      g.lineTo(0, 225);
      g.lineTo(38, 140);
      g.moveTo(-38, -190);
      g.lineTo(38, -190);
      g.stroke();
      g.restore();
    },
  };

  /* glow draws the emissive map: the same lines on black */
  const print = (id: SheetId, index: number, glow: boolean) =>
    tex(glow ? 1536 : 2048, glow ? 1070 : 1427, (g, w, h) => {
      if (!glow) {
        g.scale(w / 1536, w / 1536);
        w = 1536;
        h = 1070;
      }
      g.fillStyle = glow ? "#000" : "#0c3399";
      g.fillRect(0, 0, w, h);
      if (!glow) {
        for (let i = 0; i < 60; i++) {
          g.fillStyle = `rgba(${rnd() > 0.5 ? "120,160,235" : "5,20,65"},.04)`;
          g.beginPath();
          g.ellipse(rnd() * w, rnd() * h, 60 + rnd() * 220, 40 + rnd() * 120, rnd() * 3, 0, 7);
          g.fill();
        }
        for (const [x0, y0, x1, y1] of [[w / 3, 0, w / 3, h], [(w * 2) / 3, 0, (w * 2) / 3, h], [0, h / 2, w, h / 2]]) {
          const vertical = x0 === x1;
          for (const [o, c] of [[-9, "#04163a55"], [0, "#cfe2ff66"], [5, "#04163a40"]] as const) {
            g.strokeStyle = c;
            g.lineWidth = o ? 10 : 3;
            g.beginPath();
            g.moveTo(x0 + (vertical ? o : 0), y0 + (vertical ? 0 : o));
            g.lineTo(x1 + (vertical ? o : 0), y1 + (vertical ? 0 : o));
            g.stroke();
          }
        }
        g.strokeStyle = "#dbe8ff30";
        for (let i = 0; i < 16; i++) {
          const e = (rnd() * 4) | 0;
          const x = e < 2 ? rnd() * w : (e - 2) * w;
          const y = e < 2 ? e * h : rnd() * h;
          g.lineWidth = 1 + rnd() * 2;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + (rnd() - 0.5) * 190, y + (rnd() - 0.5) * 190);
          g.stroke();
        }
        if (id === "blog") {
          // coffee ring
          g.strokeStyle = "#2b140a";
          for (let i = 0; i < 5; i++) {
            g.globalAlpha = 0.16;
            g.lineWidth = 6 + i * 5;
            g.beginPath();
            g.arc(1250, 265, 104 + rnd() * 3, i * 0.5, i * 0.5 + 5.2);
            g.stroke();
          }
          g.globalAlpha = 1;
        }
      }
      g.strokeStyle = glow ? "#122436" : "#ffffff1c";
      g.lineWidth = 2;
      for (let i = 0; i < w; i += 48) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, h);
        g.moveTo(0, i);
        g.lineTo(w, i);
        g.stroke();
      }
      g.strokeStyle = g.fillStyle = glow ? "#a9dcff" : "#e6f1fd";
      g.lineWidth = 7;
      g.strokeRect(46, 46, w - 92, h - 92);
      g.lineCap = "round";
      g.lineWidth = 4;
      g.strokeRect(62, 62, w - 124, h - 124);
      g.beginPath();
      for (let i = 1; i < 8; i++) {
        g.moveTo((i * w) / 8, 46);
        g.lineTo((i * w) / 8, 76);
        g.moveTo((i * w) / 8, h - 46);
        g.lineTo((i * w) / 8, h - 76);
      }
      for (let i = 1; i < 6; i++) {
        g.moveTo(46, (i * h) / 6);
        g.lineTo(76, (i * h) / 6);
        g.moveTo(w - 46, (i * h) / 6);
        g.lineTo(w - 76, (i * h) / 6);
      }
      g.stroke();
      g.lineWidth = 7;
      art[id](g, glow);
      g.fillStyle = glow ? "#a9dcff" : "#fff";
      g.font = `172px ${fonts.hand}`;
      g.fillText(SHEETS[index].title, 110, 250);
      g.strokeStyle = glow ? "#a9dcff" : "#e6f1fd";
      g.lineWidth = 5;
      g.strokeRect(w - 430, h - 146, 384, 100);
      g.font = `600 44px ${fonts.body}`;
      g.fillText(`${titleBlock.sheet} ${sheetNumber(index)}`, w - 395, h - 80);
      if (!glow) fibre(g, w, h, 0.3);
    });

  const sheets = {} as Record<SheetId, T.Group>;
  SHEETS.forEach(({ id, title }, i) => {
    const geometry = new T.PlaneGeometry(SHEET_W, SHEET_H, 36, 24);
    geometry.rotateX(-Math.PI / 2);
    const p = geometry.attributes.position;
    // curl the ends up
    for (let j = 0; j < p.count; j++) {
      const u = (Math.abs(p.getX(j)) / SHEET_W) * 2;
      const v = (p.getZ(j) / SHEET_H) * 2;
      const s = p.getX(j) > 0 ? 1 : 0.55;
      p.setY(j, Math.max(0, u - 0.78) ** 2 * 3.4 * s * (0.5 + 0.5 * Math.abs(v)) + Math.sin(u * 5 + i) * 0.006);
    }
    geometry.computeVertexNormals();
    const g = hit(G(), id, tips.readSheet(title), () => open(id));
    g.userData.sheet = true;
    const material = M("#fff", 0.93, 0, {
      map: print(id, i, false),
      emissiveMap: print(id, i, true),
      emissive: "#fff",
      emissiveIntensity: 0.03,
      side: T.DoubleSide,
    });
    add(g, geometry, material);
    g.userData.m = material;
    sheets[id] = g;
  });

  /* the snapshot taped to About me */
  const photo = images.me.naturalWidth ? images.me : null;
  const snapshot = tex(420, 500, (g, w, h) => {
    g.fillStyle = "#f4eee0";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#b9b2a3";
    g.fillRect(28, 28, 364, 364);
    g.save();
    g.beginPath();
    g.rect(28, 28, 364, 364);
    g.clip();
    if (photo) {
      const q = Math.max(364 / photo.width, 364 / photo.height);
      g.drawImage(photo, 210 - (photo.width * q) / 2, 210 - (photo.height * q) / 2, photo.width * q, photo.height * q);
    }
    g.restore();
    g.fillStyle = "#2a1a0e";
    g.font = `50px ${fonts.hand}`;
    g.textAlign = "center";
    g.fillText(profile.photo.caption, 210, 458);
    fibre(g, w, h, 0.12);
  });
  const frame = G(-0.93, 0.035, 0.3, sheets.about);
  frame.rotation.y = 0.09;
  add(frame, B(0.84, 0.012, 1), M("#9298ad", 0.6, 0, { map: snapshot }));
  add(frame, B(0.34, 0.006, 0.13), M("#e2cf96", 0.6, 0, { transparent: true, opacity: 0.75 }), 0, 0.012, -0.5);

  return sheets;
}
