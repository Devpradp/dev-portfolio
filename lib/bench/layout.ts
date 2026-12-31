/** Where everything sits, for wide and for tall (phone) screens. */
import * as T from "three";
import type { World } from "./world";

const FOV_TAN = Math.tan((19 * Math.PI) / 180);

export const isTall = (width: number, height: number) => width / height < 0.95;

export const lookQ = (from: T.Vector3, to: T.Vector3, up: T.Vector3) =>
  new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(from, to, up));

function put(g: T.Object3D, x: number, z: number, r = 0, s = 1, y = 0) {
  g.position.set(x, y, z);
  g.rotation.y = r;
  g.scale.setScalar(s);
  g.userData.y = y;
}

/** The projector's lens and the slide's size, in their own coordinates. */
const LENS = new T.Vector3(-0.22, 0.25, -0.47);
const SLIDE = { w: 2.2, h: 1.29 };
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

/** How far right the wall is still on screen at this height, with the camera leaning fully right. */
function wallEdge(aspect: number, y: number) {
  const { position, target } = homeView(false, aspect);
  const camera = new T.PerspectiveCamera(38, aspect);
  camera.position.copy(position).x += 0.9; // the lean in scene.ts
  camera.lookAt(target);
  camera.updateMatrixWorld();
  const height = new T.Vector3(7, y, -3.27).project(camera).y;
  const ray = new T.Vector3(0.98, height, 0.5).unproject(camera).sub(camera.position);
  return camera.position.x + ray.x * ((-3.27 - camera.position.z) / ray.z);
}

/** Turns the projector to face its slide and stretches the beam between them. */
function throwBeam({ projector, slide, beam }: World["props"]) {
  projector.rotation.y = Math.atan2(projector.position.x - slide.position.x, projector.position.z - slide.position.z);
  projector.updateMatrixWorld(true);
  const lens = projector.localToWorld(LENS.clone());
  const points = beam.geometry.getAttribute("position");
  CORNERS.forEach(([x, y], i) => {
    points.setXYZ(i, lens.x + x * 0.05, lens.y + y * 0.05, lens.z);
    points.setXYZ(i + 4, slide.position.x + (x * SLIDE.w * slide.scale.x) / 2, slide.position.y + (y * SLIDE.h * slide.scale.y) / 2, slide.position.z);
  });
  points.needsUpdate = true;
}

export function arrange(world: World, tall: boolean, aspect: number) {
  const { sheets, room, lamp, tools, deck, props, globe, litter } = world;
  const { about, experience, projects, blog } = sheets;
  const { eye, projector, duck, mug, vise, ruler, pencil, slide } = props;
  const crate = tools[5].g;

  const z0 = -3.3;
  const z1 = tall ? 5.6 : 3.05;
  room.bench.scale.z = z1 - z0;
  room.bench.position.z = (z0 + z1) / 2;

  if (tall) {
    put(about, -1.68, -0.75, 0.06, 0.95, 0.02);
    put(experience, 1.7, -0.6, -0.05, 0.95, 0.04);
    put(projects, -1.62, 1.85, -0.04, 0.95, 0.03);
    put(blog, 1.72, 2.0, 0.07, 0.95, 0.05);
    put(lamp.lamp, -1.35, -2.35);
    lamp.lamp.position.y = 4.2;
    put(deck.deck, -1.75, 4.2, 0.08, 0.95);
    put(crate, 2.45, -2.45, -0.1);
    put(eye, 0.12, 4.7, 0.1);
    put(globe.globe, 1.12, 3.95, 0, 0.95);
    put(projector, 2.6, 4.3, 0.1, 0.9);
    put(duck, 2.4, 5.2, -0.4, 0.85);
    globe.tag.position.set(1.12, 0.02, 4.45);
    globe.tag.rotation.set(-Math.PI / 2, 0, 0);
    put(mug, -3.35, 0.9, 0.5);
    put(vise, 9, z1);
    put(ruler, 9, 0);
    put(pencil, 0.1, 3.35, 0.3);
    slide.position.set(1.8, 5.6, -3.27);
    slide.scale.setScalar(1);
    litter.bits.visible = true;
  } else {
    put(about, -3.0, -0.75, 0.1, 1, 0.02);
    put(experience, 0.75, -0.95, -0.05, 1, 0.02);
    put(projects, -1.45, 1.5, -0.06, 1, 0.05);
    put(blog, 2.35, 1.5, 0.1, 1, 0.03);
    put(lamp.lamp, -5.7, -1.7, 0);
    put(deck.deck, 4.75, -0.55, -0.14);
    put(crate, 4.35, -2.45, 0.1);
    put(globe.globe, 5.0, -2.72, 0, 0.95, 0);
    globe.globe.position.y = 2.43;
    globe.tag.position.set(5.0, 2.31, -2.18);
    globe.tag.rotation.set(0, 0, 0);
    put(eye, -4.1, 1.75, 0.3);
    put(projector, 5.2, 1.75);
    put(duck, -5.5, 2.1, 0.6, 0.88);
    put(mug, -5.35, 0.35, 0.4);
    vise.visible = false;
    put(ruler, 0.85, 2.5, 0.12, 0.7, 0.1);
    put(pencil, -1.2, 0.25, 0.25, 1, 0.1);
    // on the bare wall past the shelf, as wide as the screen leaves room for
    const width = T.MathUtils.clamp(wallEdge(aspect, 1.15) - 5.9, 0.7, 1.6);
    slide.scale.setScalar(width / SLIDE.w);
    slide.position.set(5.9 + width / 2, 1.15, -3.27);
  }

  // phones keep the slide high on the wall, where a beam would cross the whole bench
  props.beam.visible = !tall;
  if (!tall) throwBeam(props);

  const xs = tall ? [-2.62, -1.4, -0.2, 1.05, 2.5] : [-3.3, -1.95, -0.3, 1.02, 3.2];
  const scale = tall ? 0.74 : 1.08;
  tools.slice(0, 5).forEach((t, i) => {
    t.g.position.x = xs[i];
    t.g.scale.setScalar(scale);
    t.tag.scale.setScalar(tall ? 1.42 : 1);
    t.tag.rotation.x = tall ? -0.85 : 0;
    if (i === 3) t.tag.position.x = tall ? 0.3 : 0.42;
  });
  room.board.scale.x = tall ? 0.62 : 1;
  room.shelf.children.slice(1, 5).forEach((c, i) => (c.position.x = (i < 2 ? -1 : 1) * (tall ? 3.35 : 4.9)));

  lamp.lamp.children.slice(0, 4).forEach((c) => (c.visible = !tall));
  lamp.cord.visible = tall;
  lamp.head.rotation.set(tall ? 0 : 0.12, 0, tall ? 0 : 0.22);
  lamp.lamp.updateMatrixWorld(true);
  lamp.head.getWorldPosition(room.spot.position);
  room.spot.position.y -= 0.35;
  room.spot.target.position.set(tall ? 0 : 0.6, 0, tall ? 1.8 : 0.5);
}

/** The resting camera: far enough back to fit the whole bench. */
export function homeView(tall: boolean, aspect: number) {
  const target = tall ? new T.Vector3(0, 0.7, aspect > 0.6 ? 0.35 : -0.35) : new T.Vector3(0, 1.3, -0.45);
  const direction = tall ? new T.Vector3(0, 0.86, 0.62).normalize() : new T.Vector3(0, 0.56, 0.83).normalize();
  const half = tall ? 3.75 : 6.3;
  const vertical = tall ? 6.5 : 4.4;
  const position = target.clone().addScaledVector(direction, Math.max(half / (FOV_TAN * aspect), vertical / FOV_TAN));
  return { position, target };
}
