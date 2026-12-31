/**
 * The workbench: start, resize, frame loop and clean up.
 * Knows nothing about React. The page tells it what is open; it reports clicks.
 */
import * as T from "three";
import { arrange, homeView, isTall, lookQ } from "./layout";
import { createKit } from "./kit";
import { createMaterials, loadAssets, readFonts } from "./materials";
import { SHEET_H, SHEET_W } from "./objects/blueprints";
import { buildWorld } from "./world";
import type { Sound } from "./sound";
import { tips, ui } from "@/content/bench";
import type { LinkId } from "@/content/profile";
import type { SheetId } from "@/content/sheets";

export type View = SheetId | "travel" | null;

export interface BenchOptions {
  /** The canvas is created inside this element, and removed again on dispose. */
  host: HTMLElement;
  grain: HTMLElement;
  tip: HTMLElement;
  /** Real links that get positioned over the tools. */
  links: Record<LinkId, HTMLAnchorElement>;
  /** Pin buttons, in the order of content/places. */
  pins: HTMLElement[];
  sound: Sound;
  onOpen: (view: SheetId | "travel") => void;
  onRecord: () => void;
  onLamp: (lit: boolean) => void;
  /** The first frames are on screen. */
  onReady: () => void;
  /** The GPU gave up. */
  onLost: () => void;
}

export interface Bench {
  setView(view: View): void;
  /** A sheet now covers the canvas, so drawing can stop. */
  setCovered(covered: boolean): void;
  toggleLamp(): void;
  setPlaying(playing: boolean): void;
  /** The player is open: clicking the turntable now closes it. */
  setRecordOpen(open: boolean): void;
  /** Lift an object while its keyboard button has focus. */
  highlight(target: SheetId | "travel" | "deck" | null): void;
  aimAt(lat: number, lon: number): void;
  dispose(): void;
}

/* film look with richer colour: 1.0 is neutral */
function installToneMapping() {
  T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    "vec3 CustomToneMapping( vec3 color ) { color = AgXToneMapping( color ); float l = dot( color, vec3( .2126, .7152, .0722 ) ); color = max( mix( vec3( l ), color, 1.24 ), vec3( 0. ) ); return pow( color, vec3( 1.1 ) ) * 1.12; }",
  );
}

/** Returns null if `signal` aborts while loading. Throws if WebGL isn't available. */
export async function createBench(options: BenchOptions, signal: AbortSignal): Promise<Bench | null> {
  const fonts = readFonts();
  const [assets] = await Promise.all([
    loadAssets(),
    Promise.race([
      Promise.all([document.fonts.load(`40px ${fonts.hand}`), document.fonts.load(`600 40px ${fonts.body}`)]),
      new Promise((r) => setTimeout(r, 2500)),
    ]).catch(() => {}),
  ]);
  if (signal.aborted) return null;

  const { host, tip: tipElement, links, pins, sound } = options;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const R = new T.WebGLRenderer({ canvas, antialias: true });
  host.appendChild(canvas);

  installToneMapping();
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFShadowMap;
  R.toneMapping = T.CustomToneMapping;
  R.toneMappingExposure = 1.8;

  const scene = new T.Scene();
  scene.background = new T.Color("#0d0806");
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 80);
  const materials = createMaterials(R, assets.images, assets.env, fonts);
  scene.environment = materials.env;
  options.grain.style.backgroundImage = `url(${materials.speckCanvas.toDataURL()})`;

  const listeners = new AbortController();
  const on = <E extends Event>(target: EventTarget, type: string, handler: (e: E) => void) =>
    target.addEventListener(type, handler as EventListener, { signal: listeners.signal });
  let lampTimer = 0;

  let view: View = null;
  let covered = false;
  let playing = false;
  let recordOpen = false;
  // the canvas was cleared and needs a frame, even behind a sheet
  let stale = false;
  let lit = false;
  let touched = false;
  let lampLevel = 0;
  let warm = 0;
  let puff = 0;
  let hop = 0;
  let quip = 0;
  let deckVelocity = 0;
  let tall = false;
  let power = 190;
  let hover: T.Object3D | null = null;
  let mx = innerWidth / 2;
  let my = innerHeight / 2;

  const tip = (text: string, x = 0, y = 0) => {
    tipElement.style.opacity = text ? "1" : "0";
    if (!text) return;
    tipElement.textContent = text;
    tipElement.style.transform = `translate(${Math.max(8, Math.min(innerWidth - tipElement.offsetWidth - 8, x + 14))}px,${Math.max(8, y - 42)}px)`;
  };

  const setLamp = (value: boolean, auto = false) => {
    if (!auto) touched = true;
    lit = value;
    sound.fx("switch");
    options.onLamp(lit);
  };

  const kit = createKit(scene, materials);
  const world = buildWorld(kit, {
    open: (id) => options.onOpen(id),
    lamp: () => setLamp(!lit),
    record: () => options.onRecord(),
    mug: () => {
      sound.fx("clink");
      puff = 1;
    },
    duck: () => {
      sound.fx("duck");
      hop = 1;
      tip(tips.duckQuips[quip++ % tips.duckQuips.length], mx, my);
    },
  });
  const { room, lamp, sheets, tools, pull, deck, props, globe, litter, steam } = world;
  const hits = kit.hits;

  /* camera */
  const home = { position: new T.Vector3(), target: new T.Vector3() };
  let aim: { p: T.Vector3; q: T.Quaternion } | null = null;
  let flightStart = 0;
  let flightFrom: { p: T.Vector3; q: T.Quaternion };

  const zoom = (k: SheetId | "travel") => {
    const kk = Math.tan((19 * Math.PI) / 180);
    if (k === "travel") {
      const c = globe.globe.position.clone();
      c.y += 0.86 * 0.95;
      const D = (tall ? 0.62 : 0.6) / (kk * Math.min(camera.aspect * (tall ? 0.8 : 0.46), tall ? 0.36 : 0.78));
      const p = c.clone();
      p.z += D;
      p.x += tall ? 0 : D * kk * camera.aspect * 0.5;
      p.y -= tall ? D * kk * 0.52 : 0;
      return { p, q: lookQ(p, new T.Vector3(p.x, p.y, p.z - 1), camera.up) };
    }
    const g = sheets[k];
    const s = g.scale.x;
    const p = g.position.clone();
    p.y += Math.max((SHEET_H * s) / 2 / kk, (SHEET_W * s) / 2 / (kk * camera.aspect)) * 1.06;
    const up = new T.Vector3(0, 0, -1).applyAxisAngle(new T.Vector3(0, 1, 0), g.rotation.y);
    return { p, q: lookQ(p, g.position, up) };
  };

  const layout = () => {
    const w = innerWidth;
    const h = innerHeight;
    const a = w / h;
    tall = isTall(w, h);
    // lighter on phones
    R.setPixelRatio(Math.min(devicePixelRatio, tall ? 1.5 : 2));
    R.setSize(w, h, false);
    stale = true;
    const shadow = tall ? 1024 : 2048;
    if (room.spot.shadow.mapSize.x !== shadow) {
      room.spot.shadow.mapSize.set(shadow, shadow);
      room.spot.shadow.map?.dispose();
      room.spot.shadow.map = null;
    }
    camera.aspect = a;
    camera.updateProjectionMatrix();
    arrange(world, tall, a);
    power = tall ? 310 : 215;
    const rest = homeView(tall, a);
    home.position.copy(rest.position);
    home.target.copy(rest.target);
    aim = view ? zoom(view) : null;
    if (!flightStart) {
      camera.position.copy(aim ? aim.p : home.position);
      camera.quaternion.copy(aim ? aim.q : lookQ(home.position, home.target, camera.up));
    }
  };

  /* pointer */
  const ray = new T.Raycaster();
  const pointer = new T.Vector2(9, 9);
  const ground = new T.Plane(new T.Vector3(0, 1, 0), -0.3);
  const gaze = new T.Vector3(0, 0.5, 6);
  let sx = 0;
  let sy = 0;

  const pick = (e: MouseEvent) => {
    mx = e.clientX;
    my = e.clientY;
    pointer.set((mx / innerWidth) * 2 - 1, 1 - (my / innerHeight) * 2);
    ray.setFromCamera(pointer, camera);
    let o: T.Object3D | null = ray.intersectObjects(hits, true)[0]?.object ?? null;
    while (o && !o.userData.name) o = o.parent;
    return o;
  };
  const label = (g: T.Object3D) =>
    g === lamp.lamp ? (lit ? tips.lampOff : tips.lampOn) : g === deck.deck ? (recordOpen ? ui.stopRecord : ui.playRecord) : g.userData.label;

  on<PointerEvent>(canvas, "pointermove", (e) => {
    if (view) return;
    const o = pick(e);
    if (o !== hover && o?.userData.sheet) sound.fx("paper");
    hover = o;
    if (o) tip(label(o), mx, my);
    else tip("");
  });
  on(canvas, "pointerleave", () => {
    hover = null;
    tip("");
  });
  on<MouseEvent>(canvas, "click", (e) => {
    if (view) return;
    const o = pick(e);
    if (!o) return;
    o.userData.fn();
    if (o === lamp.lamp) tip(label(o), mx, my);
  });
  on<PointerEvent>(window, "pointermove", (e) => {
    mx = e.clientX;
    my = e.clientY;
  });

  /* dragging the globe */
  let drag: [number, number] | null = null;
  on<PointerEvent>(canvas, "pointerdown", (e) => {
    if (view !== "travel") return;
    drag = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  on<PointerEvent>(canvas, "pointermove", (e) => {
    if (!drag) return;
    const k = 2.4 / Math.min(innerWidth, innerHeight);
    globe.drag((e.clientX - drag[0]) * k, (e.clientY - drag[1]) * k);
    drag = [e.clientX, e.clientY];
  });
  for (const type of ["pointerup", "pointercancel"]) on(canvas, type, () => (drag = null));

  /* the links over the tools */
  for (const tool of tools) {
    const a = links[tool.id];
    const enter = () => {
      if (!tool.on) sound.fx(tool.sound);
      tool.on = true;
      const r = a.getBoundingClientRect();
      tip(tool.tip, r.left, r.top);
    };
    const leave = () => {
      tool.on = false;
      tip("");
    };
    on(a, "pointerenter", enter);
    on(a, "focus", enter);
    on(a, "pointerleave", leave);
    on(a, "blur", leave);
  }

  on(window, "resize", layout);
  on(canvas, "webglcontextlost", () => options.onLost());
  layout();

  const reflective = new Set<T.MeshStandardMaterial>();
  scene.traverse((o) => {
    for (const m of [(o as T.Mesh).material || []].flat()) if ((m as T.MeshStandardMaterial).isMeshStandardMaterial) reflective.add(m as T.MeshStandardMaterial);
  });

  const box = new T.Box3();
  const v = new T.Vector3();
  const groundPoint = new T.Vector3();
  let was: T.Object3D | null = null;
  let last = performance.now();
  let frames = 0;

  const frame = (now: number) => {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    const e = 1 - Math.exp(-dt * 9);
    const t = now / 1000;
    if (covered && !flightStart && !stale && frames >= 3) return;
    stale = false;

    /* lamp, with a flicker as it warms up */
    const wt = Math.max(0, now - warm);
    lampLevel += ((lit ? (!calm && wt > 130 && wt < 330 ? 0.15 : 1) : 0) - lampLevel) * (calm ? 1 : e * (wt < 400 ? 3 : 1.4));
    for (const m of reflective) m.envMapIntensity = m.metalness > 0.5 ? 0.1 + 0.75 * lampLevel : 0.03 + 0.16 * lampLevel;
    room.spot.intensity = power * lampLevel;
    room.fill.intensity = (tall ? 18 : 26) * lampLevel;
    room.hemi.intensity = 0.5 - 0.3 * lampLevel;
    room.moon.intensity = 1.1 - 0.95 * lampLevel;
    lamp.beamMaterial.uniforms.a.value = 0.045 * lampLevel;
    lamp.inner.material.emissiveIntensity = 1.6 * lampLevel;
    litter.dust.material.opacity = 0.5 * lampLevel;
    lamp.bulbMaterial.color.set(lampLevel > 0.5 ? "#ffe9bd" : "#5a4a38");

    /* globe and record */
    const travelling = view === "travel";
    if (hover !== was) {
      if (!view && !calm) {
        if (hover === globe.globe) globe.kick();
        if (hover === deck.deck) deckVelocity = 15;
      }
      was = hover;
    }
    if (view) globe.stop();
    globe.update(dt, e, travelling, calm);
    canvas.style.cursor = travelling ? (drag ? "grabbing" : "grab") : hover ? "pointer" : "";
    if (travelling)
      globe.spots.forEach((spot, i) => {
        const pin = pins[i];
        if (!pin) return;
        spot.getWorldPosition(v);
        const normal = v.clone().sub(globe.globe.position).setY(v.y - globe.globe.position.y - 0.86 * 0.95);
        const facing = normal.dot(camera.position.clone().sub(v)) > 0;
        pin.style.visibility = facing ? "" : "hidden";
        v.project(camera);
        pin.style.transform = `translate(${((v.x + 1) / 2) * innerWidth}px,${((1 - v.y) / 2) * innerHeight}px)`;
      });
    deck.disc.rotation.y -= deckVelocity * dt;
    deckVelocity *= Math.exp(-dt * 2.2);
    pull(calm ? 0 : tools[4].h);

    /* hover lifts */
    for (const g of hits) {
      const u = g.userData;
      const up = hover === g && !view;
      u.lift += ((up ? 1 : 0) - u.lift) * e;
      if (u.sheet) {
        g.position.y = u.y + u.lift * 0.22;
        u.m.emissiveIntensity = 0.03 + 0.6 * (1 - lampLevel) + 0.05 * u.lift;
      }
    }
    for (const s of tools) {
      s.h += ((s.on ? 1 : 0) - s.h) * e;
      s.b.position.y = s.h * (s.pin ? 0.26 : 0.14);
      s.b.position.z = s.h * (s.pin ? 0 : 0.16);
      s.tag.rotation.z = calm ? 0 : Math.sin(t * 1.3 + s.g.position.x) * 0.025 + Math.sin(t * 9) * 0.09 * s.h;
    }
    if (playing && !calm) deck.disc.rotation.y -= dt * 3.5;
    deck.arm.rotation.y += ((playing ? -0.52 : 0.02) - deck.arm.rotation.y) * e * 0.5;

    /* props */
    ray.setFromCamera(pointer.set((mx / innerWidth) * 2 - 1, 1 - (my / innerHeight) * 2), camera);
    const gp = ray.ray.intersectPlane(ground, groundPoint);
    if (gp && !view) gaze.lerp(gp.setY(0.6), e);
    props.eye.updateMatrixWorld();
    props.cam.lookAt(gaze.x, 0.55, Math.max(gaze.z, props.eye.position.z + 0.35));
    props.led.visible = calm || t % 1.4 < 0.9;
    props.slideMaterial.opacity += ((hover === props.projector ? 0.85 : 0) - props.slideMaterial.opacity) * e;
    props.beamMaterial.opacity = props.slideMaterial.opacity * 0.22;
    hop = Math.max(0, hop - dt * 2.6);
    props.duck.position.y = Math.sin(hop * Math.PI) * 0.45;
    puff = Math.max(0, puff - dt * 0.5);
    steam.forEach((s, i) => {
      const f = ((calm ? 0 : t * 0.22) + i / 5) % 1;
      s.position.set(Math.sin(f * 6 + i) * 0.09, 0.65 + f * 1.1, 0);
      s.scale.setScalar(0.18 + f * 0.45);
      s.material.opacity = Math.sin(f * Math.PI) * (0.1 + 0.35 * puff);
    });
    if (!calm) litter.dust.position.set(Math.sin(t * 0.1) * 0.3, Math.sin(t * 0.17) * 0.2, 0);

    /* camera */
    const nx = calm || tall ? 0 : (mx / innerWidth) * 2 - 1;
    const ny = calm || tall ? 0 : (my / innerHeight) * 2 - 1;
    sx += (nx - sx) * e * 0.4;
    sy += (ny - sy) * e * 0.4;
    v.copy(home.position);
    v.x += sx * 0.9;
    v.y -= sy * 0.45;
    const toP = aim ? aim.p : v;
    const toQ = aim ? aim.q : lookQ(v, home.target, camera.up);
    if (flightStart) {
      const k = Math.min(1, (now - flightStart) / 1050);
      const s = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      camera.position.lerpVectors(flightFrom.p, toP, s);
      camera.quaternion.slerpQuaternions(flightFrom.q, toQ, s);
      if (k === 1) flightStart = 0;
    } else {
      camera.position.copy(toP);
      camera.quaternion.copy(toQ);
    }
    lamp.lamp.visible = !(tall && aim);

    /* keep the links over their tools */
    const show = !view && !flightStart;
    // leave the links in their loading-screen places until the bench is about to appear
    for (const tool of frames >= 2 ? tools : []) {
      const a = links[tool.id];
      a.style.display = show ? "" : "none";
      if (!show) continue;
      // measure the tape measure closed, so its link doesn't stretch with it
      if (tool === tools[4]) pull(0);
      box.setFromObject(tool.g);
      if (tool === tools[4]) pull(calm ? 0 : tool.h);
      let x0 = 1e9;
      let y0 = 1e9;
      let x1 = -1e9;
      let y1 = -1e9;
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
        const X = ((v.x + 1) / 2) * innerWidth;
        const Y = ((1 - v.y) / 2) * innerHeight;
        x0 = Math.min(x0, X);
        y0 = Math.min(y0, Y);
        x1 = Math.max(x1, X);
        y1 = Math.max(y1, Y);
      }
      a.style.transform = `translate(${x0}px,${y0}px)`;
      a.style.width = `${x1 - x0}px`;
      a.style.height = `${y1 - y0}px`;
    }

    R.render(scene, camera);
    if (++frames === 3) {
      options.onReady();
      // the lamp's one second starts from the first drawn frame
      lampTimer = window.setTimeout(() => {
        if (touched) return;
        setLamp(true, true);
        warm = performance.now();
      }, 1000);
    }
  };
  R.setAnimationLoop(frame);

  return {
    setView(next) {
      if (next === view) return;
      view = next;
      covered = false;
      drag = null;
      hover = null;
      tip("");
      for (const tool of tools) tool.on = false;
      canvas.style.touchAction = view === "travel" ? "none" : "";
      sound.fx("paper");
      flightFrom = { p: camera.position.clone(), q: camera.quaternion.clone() };
      aim = view ? zoom(view) : null;
      flightStart = calm ? 0 : performance.now();
      if (calm && aim) {
        camera.position.copy(aim.p);
        camera.quaternion.copy(aim.q);
      }
    },
    setCovered(value) {
      covered = value;
    },
    toggleLamp: () => setLamp(!lit),
    setPlaying(value) {
      playing = value;
    },
    setRecordOpen(value) {
      recordOpen = value;
      if (hover === deck.deck && !view) tip(label(deck.deck), mx, my);
    },
    highlight(target) {
      hover = target === "travel" ? globe.globe : target === "deck" ? deck.deck : target ? sheets[target] : null;
    },
    aimAt: (lat, lon) => globe.aim(lat, lon),
    dispose() {
      R.setAnimationLoop(null);
      clearTimeout(lampTimer);
      listeners.abort();
      scene.traverse((o) => {
        const mesh = o as T.Mesh;
        mesh.geometry?.dispose();
        for (const m of [mesh.material || []].flat()) m.dispose();
      });
      room.spot.shadow.map?.dispose();
      materials.dispose();
      R.dispose();
      R.forceContextLoss();
      canvas.remove();
      for (const tool of tools) links[tool.id].removeAttribute("style");
    },
  };
}
