/** The globe, its pins and how it turns. */
import * as T from "three";
import { add, C, Lt, rod } from "../kit";
import type { Kit } from "../kit";
import { tips, ui } from "@/content/bench";
import { places } from "@/content/places";

export function buildGlobe({ mat, G, hit, ao, paperTag }: Kit, open: () => void) {
  const { M, Ph, ph, brass, handleX } = mat;
  const globe = hit(G(), "travel", tips.travels, open);
  const frame = G(0, 0.86, 0, globe);
  const pivot = G(0, 0, 0, frame);
  add(globe, Lt([[0, 0], [0.4, 0], [0.42, 0.03], [0.4, 0.07], [0.3, 0.1], [0.12, 0.13], [0.06, 0.18], [0.045, 0.27], [0, 0.27]], 64), handleX);
  ao(globe, 1.3, 1.1);
  const ball = add(pivot, new T.SphereGeometry(0.56, 96, 64), Ph("#fff", 0.6, 0.25, { map: ph("globe", 1, 1, 0, 0, true) }));
  const meridian = add(frame, new T.TorusGeometry(0.605, 0.018, 14, 90, Math.PI * 1.02), brass, 0, 0, 0, 0, 0, Math.PI * 0.99 + Math.PI / 2);
  meridian.scale.z = 1.6;
  for (const y of [-0.6, 0.6]) add(frame, C(0.03, 0.03, 0.09, 20), brass, 0, y, 0);

  const at = (lat: number, lon: number, d = 0.565) => {
    const f = ((90 - lat) * Math.PI) / 180;
    const q = ((lon + 180) * Math.PI) / 180;
    return new T.Vector3(-d * Math.sin(f) * Math.cos(q), d * Math.cos(f), d * Math.sin(f) * Math.sin(q));
  };
  const spots = places.map((p) => {
    const o = add(ball, new T.SphereGeometry(0.012, 14, 10), Ph("#a81f16", 0.3, 0.6));
    o.position.copy(at(p.lat, p.lon));
    return o;
  });

  const tag = G();
  paperTag(tag, ui.travelsTag);
  rod(tag, [0, -0.23, 0], [0, 0.06, -0.06], 0.012, M("#d8c39a"));

  /* turning */
  let yaw = -1.9;
  let pitch = 0;
  let targetYaw: number | null = null;
  let targetPitch = 0;
  let velocity = 0;

  return {
    globe,
    tag,
    spots,
    kick: () => (velocity = 15),
    stop: () => (velocity = 0),
    aim(lat: number, lon: number) {
      const v = at(lat, lon);
      let y = -Math.atan2(v.x, v.z);
      while (y - yaw > Math.PI) y -= Math.PI * 2;
      while (y - yaw < -Math.PI) y += Math.PI * 2;
      targetYaw = y;
      targetPitch = ((lat * Math.PI) / 180) * 0.75;
    },
    drag(dx: number, dy: number) {
      targetYaw = null;
      yaw += dx;
      pitch = targetPitch = Math.max(-1.2, Math.min(1.2, pitch + dy));
    },
    update(dt: number, e: number, travelling: boolean, calm: boolean) {
      frame.rotation.z += ((travelling ? 0 : -0.38) - frame.rotation.z) * e;
      if (travelling) {
        if (targetYaw != null) yaw += (targetYaw - yaw) * (calm ? 1 : e * 0.6);
        pitch += (targetPitch - pitch) * (calm ? 1 : e * 0.6);
      } else {
        pitch += (0 - pitch) * e;
        if (!calm) yaw += dt * 0.12;
      }
      ball.rotation.y = yaw;
      pivot.rotation.x = pitch;
      yaw += velocity * dt;
      velocity *= Math.exp(-dt * 2.2);
    },
  };
}
