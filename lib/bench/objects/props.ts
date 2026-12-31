/** Camera, projector, mug, duck, vise, ruler, pencil, shavings, dust and steam. */
import * as T from "three";
import { add, B, C, Lt, RB } from "../kit";
import type { Kit } from "../kit";
import { labels, tips } from "@/content/bench";

export function buildProps({ scene, mat, G, hit, ao }: Kit, actions: { projects: () => void; mug: () => void; duck: () => void }) {
  const { M, Ph, ph, tex, rnd, fonts, images, iron, steel, black } = mat;

  /* EDEN's camera, which watches the pointer */
  const eye = hit(G(), "eden", tips.eden, actions.projects);
  add(eye, Lt([[0, 0], [0.29, 0], [0.3, 0.02], [0.29, 0.05], [0.12, 0.07], [0.06, 0.1], [0.045, 0.16], [0.045, 0.5], [0, 0.5]], 48), iron);
  ao(eye, 0.95, 0.95);
  add(eye, new T.SphereGeometry(0.075, 24, 16), iron, 0, 0.5, 0);
  const cam = G(0, 0.68, 0, eye);
  const shell = M("#b9b7b0", 0.5, 0, { roughnessMap: ph("scratch", 0.7, 0.7) });
  shell.roughness = 1;
  add(cam, Lt([[0, -0.36], [0.12, -0.36], [0.16, -0.33], [0.17, -0.28], [0.17, 0.3], [0.155, 0.335], [0.14, 0.335]], 48), shell, 0, 0, 0, Math.PI / 2);
  const hood = shell.clone();
  hood.side = T.DoubleSide;
  add(cam, new T.CylinderGeometry(0.205, 0.205, 0.86, 40, 1, true, Math.PI * 0.55, Math.PI * 0.9), hood, 0, 0.012, 0.05, Math.PI / 2);
  add(cam, C(0.142, 0.142, 0.03, 48), Ph("#050506", 0.12, 1), 0, 0, 0.315, Math.PI / 2);
  add(cam, Lt([[0.045, 0], [0.075, 0], [0.08, 0.03], [0.06, 0.045], [0.045, 0.03]], 40), black, 0, 0, 0.33, Math.PI / 2);
  add(cam, new T.SphereGeometry(0.05, 32, 20), Ph("#12182b", 0.05, 1), 0, 0, 0.32);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    add(cam, new T.SphereGeometry(0.013, 10, 8), M("#3a0f12", 0.2), Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.332);
  }
  const led = add(cam, new T.SphereGeometry(0.016), new T.MeshBasicMaterial({ color: "#ff3a26" }), 0, -0.112, 0.336);

  /* LovaSlide's projector and the slide it throws on the wall */
  const projector = hit(G(), "lova", tips.lova, actions.projects);
  {
    const dark = M("#2c2d2f", 0.75);
    const rubber = M("#0e0f10", 0.5);
    add(projector, RB(1, 0.3, 0.74, 0.06), dark, 0, 0.23, 0);
    add(projector, RB(0.9, 0.06, 0.64, 0.028), M("#3a3b3d", 0.6), 0, 0.385, 0);
    ao(projector, 1.5, 1.2, 1);
    add(projector, Lt([[0.13, 0], [0.17, 0], [0.175, 0.03], [0.165, 0.05], [0.17, 0.07], [0.17, 0.1], [0.15, 0.12], [0.15, 0.2], [0.125, 0.21], [0.12, 0.1]], 48), rubber, -0.22, 0.25, -0.36, -Math.PI / 2);
    add(projector, new T.SphereGeometry(0.11, 32, 16), Ph("#101a2e", 0.05, 1), -0.22, 0.25, -0.45);
    for (let i = 0; i < 9; i++) add(projector, B(0.022, 0.15, 0.012), rubber, 0.1 + i * 0.042, 0.23, 0.37);
    for (let i = 0; i < 3; i++) add(projector, C(0.028, 0.028, 0.02, 24), i ? dark : M("#6b2018", 0.4), -0.36 + i * 0.09, 0.42, 0.2);
    for (const [x, z] of [[-0.4, 0.27], [0.4, 0.27], [-0.4, -0.27], [0.4, -0.27]]) add(projector, C(0.05, 0.045, 0.08, 20), rubber, x, 0.04, z);
    const badge = tex(256, 68, (g, w) => {
      g.fillStyle = "#cfcabd";
      g.font = `600 50px ${fonts.body}`;
      g.textAlign = "center";
      g.fillText(labels.projector, w / 2, 50);
    });
    add(projector, new T.PlaneGeometry(0.34, 0.09), M("#fff", 0.6, 0, { transparent: true, map: badge }), -0.27, 0.23, 0.372);
  }
  const slideMaterial = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    map: tex(512, 300, (g, w, h) => {
      g.fillStyle = "#6d624d";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fff1cf";
      g.font = `600 46px ${fonts.body}`;
      g.fillText(labels.projector, 36, 68);
      [80, 130, 105, 170].forEach((b, i) => g.fillRect(40 + i * 110, 270 - b, 74, b));
    }),
  });
  const slide = new T.Mesh(new T.PlaneGeometry(2.2, 1.29), slideMaterial);
  scene.add(slide);
  slide.renderOrder = 2;
  /* the light between lens and wall; arrange() shapes it */
  const beamGeometry = new T.BufferGeometry();
  beamGeometry.setAttribute("position", new T.BufferAttribute(new Float32Array(8 * 3), 3));
  // bright at the lens (first four corners), faint at the wall
  beamGeometry.setAttribute("color", new T.Float32BufferAttribute([1, 1, 1, 1].flatMap(() => [1, 0.85, 0.6]).concat([1, 1, 1, 1].flatMap(() => [0.25, 0.21, 0.15])), 3));
  beamGeometry.setIndex([0, 1, 2, 3].flatMap((i) => [i, (i + 1) % 4, i + 4, (i + 1) % 4, ((i + 1) % 4) + 4, i + 4]));
  const beamMaterial = new T.MeshBasicMaterial({ transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, vertexColors: true });
  const beam = new T.Mesh(beamGeometry, beamMaterial);
  beam.frustumCulled = false;
  scene.add(beam);

  /* the mug */
  const mug = hit(G(), "mug", tips.mug, actions.mug);
  {
    const glaze = Ph("#fff", 0.42, 0.35, {
      side: T.DoubleSide,
      map: tex(512, 256, (g, w, h) => {
        g.fillStyle = "#cfc6b4";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          g.fillStyle = rnd() > 0.4 ? "#5b4632" : "#8d7a62";
          g.globalAlpha = 0.25 + rnd() * 0.5;
          g.beginPath();
          g.arc(rnd() * w, rnd() * h, 0.4 + rnd() * 1.3, 0, 7);
          g.fill();
        }
      }),
    });
    add(mug, Lt([[0, 0.015], [0.2, 0], [0.235, 0.01], [0.262, 0.05], [0.285, 0.2], [0.296, 0.58], [0.292, 0.605], [0.28, 0.612], [0.268, 0.6], [0.262, 0.5], [0.25, 0.12], [0.2, 0.06], [0, 0.06]], 72), glaze);
    const curve = new T.CatmullRomCurve3([[0.27, 0.5], [0.4, 0.52], [0.485, 0.42], [0.48, 0.27], [0.39, 0.15], [0.27, 0.13]].map(([x, y]) => new T.Vector3(x, y, 0)));
    add(mug, new T.TubeGeometry(curve, 40, 0.034, 16), glaze).scale.z = 1.35;
    ao(mug, 1.05, 1.05);
    const tea = tex(256, 256, (g, w) => {
      const q = g.createRadialGradient(128, 128, 20, 128, 128, 128);
      q.addColorStop(0, "#7f9150");
      q.addColorStop(0.85, "#6d8041");
      q.addColorStop(1, "#a7b27a");
      g.fillStyle = q;
      g.fillRect(0, 0, w, w);
      for (let i = 0; i < 260; i++) {
        g.globalAlpha = 0.25;
        g.fillStyle = "#c3cc9a";
        const a = rnd() * 7;
        const d = 95 + rnd() * 28;
        g.beginPath();
        g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 0.8 + rnd() * 2.6, 0, 7);
        g.fill();
      }
    });
    add(mug, C(0.262, 0.262, 0.01, 48), M("#fff", 0.55, 0, { map: tea }), 0, 0.52, 0);
  }

  /* the duck */
  const duck = hit(G(), "duck", tips.duck, actions.duck);
  {
    const yellow = Ph("#e8a80c", 0.45, 0.25);
    const body = new T.SphereGeometry(0.27, 48, 32);
    const p = body.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      const y = p.getY(i);
      const t = Math.max(0, -z / 0.27);
      p.setXYZ(i, p.getX(i) * (1 - 0.25 * t * t), Math.max(-0.17, y * 0.78) + t ** 3 * 0.17, z * 1.18);
    }
    body.computeVertexNormals();
    add(duck, body, yellow, 0, 0.175, 0);
    add(duck, new T.SphereGeometry(0.165, 40, 28), yellow, 0, 0.45, 0.13);
    const bill = M("#a8501a", 0.5);
    add(duck, new T.SphereGeometry(0.075, 28, 18), bill, 0, 0.445, 0.3).scale.set(1.1, 0.28, 1);
    add(duck, new T.SphereGeometry(0.065, 28, 18), bill, 0, 0.42, 0.285).scale.set(1, 0.25, 0.9);
    for (const x of [-0.075, 0.075]) add(duck, new T.SphereGeometry(0.02, 16, 12), Ph("#080706", 0.1, 1), x, 0.5, 0.268);
    ao(duck, 0.95, 0.95);
  }

  const vise = G();
  add(vise, B(0.9, 0.45, 0.5), iron, 0, -0.1, 0.1);
  add(vise, B(0.9, 0.45, 0.22), iron, 0, -0.1, 0.62);
  add(vise, C(0.07, 0.07, 0.9), steel, 0, -0.2, 0.75, Math.PI / 2);
  add(vise, C(0.035, 0.035, 0.8), steel, 0, -0.2, 1.15, 0, 0, 1);

  const ruler = G();
  const rulerFace = tex(1024, 102, (g, w, h) => {
    g.save();
    g.translate(0, h);
    g.rotate(-Math.PI / 2);
    g.filter = "brightness(1.9) saturate(.8)";
    if (images.grip.naturalWidth) g.drawImage(images.grip, 0, 0, h, w);
    g.restore();
    g.fillStyle = "#3a2413";
    for (let i = 0; i < 96; i++) g.fillRect(8 + i * 10.6, 0, 2, i % 8 ? (i % 4 ? 20 : 32) : 50);
  });
  add(ruler, B(2.4, 0.03, 0.24), M("#fff", 0.5, 0, { map: rulerFace }), 0, 0.02, 0);

  const pencil = G();
  add(pencil, C(0.05, 0.05, 1.3, 6), Ph("#a8281a", 0.4, 0.4), 0, 0.05, 0, 0, 0, Math.PI / 2);
  add(pencil, new T.ConeGeometry(0.05, 0.16, 6), M("#e4c48f"), -0.73, 0.05, 0, 0, 0, Math.PI / 2);

  return { eye, cam, led, projector, slide, slideMaterial, beam, beamMaterial, mug, duck, vise, ruler, pencil };
}

/** Sawdust, shavings and screws. Built after the crate to keep the random sequence. */
export function buildLitter({ mat, G, scene }: Kit) {
  const { M, rnd, steel, tex } = mat;
  const bits = G();
  const scatter = (geometry: T.BufferGeometry, material: T.Material, n: number, place: (d: T.Object3D, i: number) => void) => {
    const mesh = new T.InstancedMesh(geometry, material, n);
    const d = new T.Object3D();
    for (let i = 0; i < n; i++) {
      d.position.set(0, 0, 0);
      d.rotation.set(0, 0, 0);
      d.scale.setScalar(1);
      place(d, i);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    }
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.raycast = () => {};
    bits.add(mesh);
  };
  const near = (x: number, z: number, q: number) => {
    const a = rnd() * 7;
    const b = Math.sqrt(-Math.log(1 - rnd() * 0.95)) * q;
    return [x + Math.cos(a) * b, z + Math.sin(a) * b * 0.7];
  };
  scatter(new T.TetrahedronGeometry(0.017), M("#a98a63", 0.95), 420, (d, i) => {
    const [x, z] = i % 3 ? near(3.9, 2.2, 0.6) : near(-4.3, 0.75, 0.8);
    d.position.set(x, 0.012, Math.min(2.9, z));
    d.rotation.set(rnd() * 6, rnd() * 6, 0);
    d.scale.setScalar(0.5 + rnd() * 1.3);
  });
  scatter(new T.CylinderGeometry(0.075, 0.06, 0.09, 14, 1, true, 0, 4.6), M("#b08a5c", 0.85, 0, { side: T.DoubleSide }), 13, (d, i) => {
    const [x, z] = i % 2 ? near(3.9, 2.25, 0.5) : near(-4.3, 0.8, 0.5);
    d.position.set(x, 0.06, Math.min(2.85, z));
    d.rotation.set(Math.PI / 2 + rnd() * 0.5, rnd() * 6, rnd() * 6);
    d.scale.setScalar(0.7 + rnd() * 0.7);
  });
  const screws = [[-2.9, 2.75], [3.0, -0.55], [2.75, -0.15], [3.2, 0.05], [-4.7, -0.4]];
  scatter(C(0.022, 0.012, 0.3, 10), steel, 5, (d, i) => {
    d.position.set(screws[i][0], 0.035, screws[i][1]);
    d.rotation.set(Math.PI / 2, 0, i * 1.7);
  });
  scatter(C(0.055, 0.03, 0.035, 14), steel, 5, (d, i) => {
    const a = i * 1.7;
    d.position.set(screws[i][0] + Math.sin(a) * 0.15, 0.04, screws[i][1] - Math.cos(a) * 0.15);
    d.rotation.set(Math.PI / 2, 0, a);
  });

  const n = 90;
  const seeds = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) seeds[i] = rnd();
  const dust = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({ color: "#ffd9a0", size: 0.03, transparent: true, opacity: 0.5, depthWrite: false }),
  );
  dust.geometry.setAttribute(
    "position",
    new T.BufferAttribute(seeds.map((v, i) => (i % 3 === 0 ? v * 11 - 5.5 : i % 3 === 1 ? v * 4.5 + 0.3 : v * 5 - 2)), 3),
  );
  scene.add(dust);

  const soft = tex(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "#ffffff");
    r.addColorStop(1, "#ffffff00");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  });
  const steam = (mug: T.Object3D) =>
    [0, 1, 2, 3, 4].map(() => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: soft, transparent: true, opacity: 0, depthWrite: false }));
      s.raycast = () => {};
      mug.add(s);
      return s;
    });

  return { bits, dust, steam };
}
