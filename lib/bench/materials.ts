/** Textures, wood, steel, enamel and the workshop light. */
import * as T from "three";

const FILES = {
  wood: "/bench/wood-color.jpg",
  woodN: "/bench/wood-normal.jpg",
  woodR: "/bench/wood-roughness.jpg",
  grip: "/bench/handle-wood.jpg",
  scratch: "/bench/metal-scratches.jpg",
  globe: "/bench/globe.jpg",
  me: "/bench/profile.jpg",
  cover: "/bench/record-cover.jpg",
};

export type Images = Record<keyof typeof FILES, HTMLImageElement>;

export async function loadAssets() {
  const images = {} as Images;
  const [env] = await Promise.all([
    fetch("/bench/workshop-light.bin")
      .then((r) => (r.ok ? r.arrayBuffer() : new ArrayBuffer(0)))
      .catch(() => new ArrayBuffer(0)),
    ...(Object.keys(FILES) as (keyof typeof FILES)[]).map(async (k) => {
      const image = new Image();
      image.src = FILES[k];
      // A missing texture should not take the whole bench down.
      await image.decode().catch(() => {});
      images[k] = image;
    }),
  ]);
  return { images, env: new Uint8Array(env) };
}

/** Font family lists as next/font registered them, for painting on canvas. */
export function readFonts() {
  const style = getComputedStyle(document.documentElement);
  return {
    hand: style.getPropertyValue("--font-hand").trim() || "cursive",
    body: style.getPropertyValue("--font-body").trim() || "sans-serif",
  };
}

export function createMaterials(R: T.WebGLRenderer, images: Images, envData: Uint8Array, fonts: ReturnType<typeof readFonts>) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* Every texture made here is tracked, including ones no material ends up holding. */
  const textures: T.Texture[] = [];
  const track = <X extends T.Texture>(t: X) => (textures.push(t), t);

  const tex = (w: number, h: number, f: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d")!, w, h);
    const t = track(new T.CanvasTexture(c));
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  /* photographed textures */
  const ph = (k: keyof Images, x = 1, y = 1, ox = 0, oy = 0, srgb = false) => {
    const t = track(new T.Texture(images[k]));
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(x, y);
    t.offset.set(ox, oy);
    t.anisotropy = 16;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  const boards = (x: number, y: number, ox: number, oy: number, color: string, k = 1) => {
    const m = new T.MeshStandardMaterial({
      map: ph("wood", x, y, ox, oy, true),
      normalMap: ph("woodN", x, y, ox, oy),
      roughnessMap: ph("woodR", x, y, ox, oy),
      roughness: 1.55,
      normalScale: new T.Vector2(1.4, 1.4),
    });
    m.color.set(color).multiplyScalar(k);
    return m;
  };

  const speck = tex(256, 256, (g, w) => {
    const d = g.createImageData(w, w);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = (rnd() * 255) | 0;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  });
  const speckCanvas = speck.image as HTMLCanvasElement;
  const fibre = (g: CanvasRenderingContext2D, w: number, h: number, alpha: number) => {
    g.save();
    g.globalAlpha = alpha;
    g.globalCompositeOperation = "overlay";
    g.fillStyle = g.createPattern(speckCanvas, "repeat")!;
    g.fillRect(0, 0, w, h);
    g.restore();
  };

  const M = (color: string, rough = 0.7, metal = 0, o: T.MeshStandardMaterialParameters = {}) =>
    new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
  const Ph = (color: string, roughness: number, clearcoat = 0, o: T.MeshPhysicalMaterialParameters = {}) =>
    new T.MeshPhysicalMaterial({ color, roughness, clearcoat, clearcoatRoughness: 0.2, ...o });

  const steel = M("#b9bcc0", 0.32, 0.75);
  const iron = M("#3b3d40", 0.5, 0.6);
  const brass = M("#c8963e", 0.35, 0.7);
  const black = M("#17130f", 0.55, 0.1);
  const handle = M("#fff", 0.62, 0, { map: ph("grip", 1, 1, 0, 0, true), roughnessMap: ph("scratch", 1, 1) });
  const red = new T.MeshPhysicalMaterial({ color: "#164534", roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.25 });
  handle.color.setScalar(1.9);
  handle.roughness = 1.1;

  /* workshop light captured from a real room */
  const env = (() => {
    const w = 256;
    const h = 128;
    const d = new Float32Array(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      const e = envData.length ? 2 ** (envData[i * 4 + 3] - 128) / 255 : 0;
      for (let q = 0; q < 3; q++) d[i * 4 + q] = envData.length ? envData[i * 4 + q] * e * [1.2, 0.98, 0.5][q] : 0.3;
      d[i * 4 + 3] = 1;
    }
    const t = new T.DataTexture(d, w, h, T.RGBAFormat, T.FloatType);
    t.mapping = T.EquirectangularReflectionMapping;
    t.magFilter = t.minFilter = T.LinearFilter;
    t.needsUpdate = true;
    const pmrem = new T.PMREMGenerator(R);
    const target = pmrem.fromEquirectangular(t);
    t.dispose();
    pmrem.dispose();
    return target;
  })();

  /* soft dark patch where an object meets a surface */
  const aoTextures = [0, 1].map((k) =>
    tex(128, 128, (g, w) => {
      if (k) {
        g.shadowColor = "#000";
        g.shadowBlur = 26;
        g.shadowOffsetX = 300;
        for (let i = 0; i < 2; i++) g.fillRect(-300 + 26, 26, 76, 76);
      } else {
        const q = g.createRadialGradient(64, 64, 10, 64, 64, 64);
        q.addColorStop(0, "#000000f0");
        q.addColorStop(0.55, "#00000090");
        q.addColorStop(1, "#00000000");
        g.fillStyle = q;
        g.fillRect(0, 0, w, w);
      }
    }),
  );

  /* brushed grain: several widths of streak, so it still reads when small */
  const grain = (turn: boolean, lo: number, hi: number, srgb: boolean) => {
    const t = tex(
      1024,
      1024,
      (g, w) => {
        if (turn) {
          g.translate(w, 0);
          g.rotate(Math.PI / 2);
        }
        g.fillStyle = `rgb(${(lo + hi) / 2},${(lo + hi) / 2},${(lo + hi) / 2})`;
        g.fillRect(0, 0, w, w);
        for (const [n, width, a] of [[260, 9, 0.1], [900, 3, 0.16], [2600, 1, 0.22]])
          for (let i = 0; i < n; i++) {
            const v = (lo + rnd() * (hi - lo)) | 0;
            const x = rnd() * w - 200;
            const l = 150 + rnd() * 900;
            g.globalAlpha = a;
            g.fillStyle = `rgb(${v},${v},${v})`;
            g.fillRect(x, rnd() * w, l, width * (0.5 + rnd()));
          }
      },
      srgb,
    );
    t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  };
  const mCol = grain(false, 196, 255, true);
  grain(false, 70, 190, false); // unused, like the one below: they keep the random sequence the look was tuned on
  const mColV = grain(true, 196, 255, true);
  grain(true, 70, 190, false);

  Object.assign(steel, { metalness: 1, roughness: 0.78, map: mCol, roughnessMap: ph("scratch", 0.8, 0.8) });
  steel.color.set("#a4a8ae");
  const steelV = steel.clone();
  steelV.map = mColV;
  steelV.roughnessMap = ph("scratch", 1.1, 1.1, 0.3, 0.2);
  Object.assign(iron, { metalness: 0.9, roughness: 0.95, roughnessMap: ph("scratch", 0.7, 0.7) });
  Object.assign(brass, { metalness: 1, roughness: 0.7, roughnessMap: ph("scratch", 0.6, 0.6) });
  brass.color.set("#b08a4c");
  const steelS = steel.clone();
  steelS.map = track(mCol.clone());
  steelS.roughnessMap = ph("scratch", 0.6, 0.6, 0.1, 0.3);
  steelS.map.repeat.set(0.45, 0.9);
  steelS.map.offset.set(0.5, 0.1);

  const handleX = handle.clone();
  handleX.map = ph("grip", 0.9, 0.9, 0.1, 0.1, true);

  /* a paper tag hanging on a string */
  const tagTexture = (text: string) =>
    tex(512, 232, (g, w, h) => {
      g.fillStyle = "#d8bf92";
      g.beginPath();
      g.moveTo(50, 6);
      g.lineTo(w - 50, 6);
      g.lineTo(w - 6, 60);
      g.lineTo(w - 6, h - 6);
      g.lineTo(6, h - 6);
      g.lineTo(6, 60);
      g.fill();
      g.fillStyle = "#1c0e05";
      g.beginPath();
      g.arc(w / 2, 34, 13, 0, 7);
      g.fill();
      g.font = `112px ${fonts.hand}`;
      g.textAlign = "center";
      g.fillText(text, w / 2, 168, w - 44);
      g.lineWidth = 5;
      g.strokeStyle = "#1c0e05";
      g.strokeText(text, w / 2, 168, w - 44);
      g.globalCompositeOperation = "source-atop";
      g.globalAlpha = 0.22;
      g.fillStyle = g.createPattern(speckCanvas, "repeat")!;
      g.fillRect(0, 0, w, h);
    });

  const dispose = () => {
    textures.forEach((t) => t.dispose());
    env.dispose();
  };

  return {
    rnd, track, tex, ph, boards, fibre, M, Ph, tagTexture, speckCanvas, aoTextures,
    steel, steelV, steelS, iron, brass, black, handle, handleX, red,
    env: env.texture, images, fonts, dispose,
  };
}

export type Materials = ReturnType<typeof createMaterials>;
