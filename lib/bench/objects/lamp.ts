/** The desk lamp, which hangs from a cord on tall screens. */
import * as T from "three";
import { add, C, Lt, rod } from "../kit";
import type { Kit } from "../kit";

export function buildLamp({ mat, G, hit, ao }: Kit, toggle: () => void) {
  const { M, red, brass, iron, black } = mat;
  const lamp = hit(G(), "lamp", "", toggle);
  // layout() hides the first four children (the stand) on tall screens.
  add(lamp, Lt([[0, 0], [0.66, 0], [0.7, 0.03], [0.69, 0.07], [0.6, 0.11], [0.3, 0.14], [0.13, 0.17], [0.1, 0.26], [0, 0.27]]), red);
  rod(lamp, [0, 0.1, 0], [-0.55, 2.5, 0], 0.055, brass);
  rod(lamp, [-0.55, 2.5, 0], [1.35, 4.15, 0.75], 0.055, brass);
  const joint = add(lamp, C(0.1, 0.1, 0.2, 32), brass, -0.55, 2.5, 0, Math.PI / 2);
  add(joint, C(0.05, 0.05, 0.34, 24), iron);
  ao(lamp, 1.9, 1.9);

  const head = G(1.35, 4.1, 0.75, lamp);
  head.rotation.set(0.12, 0, 0.22);
  const shade = add(head, Lt([[0, 0.36], [0.13, 0.355], [0.2, 0.33], [0.27, 0.25], [0.38, 0.08], [0.55, -0.16], [0.7, -0.38], [0.735, -0.44], [0.74, -0.47], [0.725, -0.475]]), red);
  const inner = add(
    head,
    Lt([[0, 0.3], [0.12, 0.29], [0.25, 0.22], [0.36, 0.06], [0.53, -0.18], [0.68, -0.39], [0.72, -0.465]]),
    M("#e9e2d2", 0.5, 0, { side: T.DoubleSide, emissive: "#ffdcae" }),
  );
  inner.castShadow = false;
  red.side = T.DoubleSide;
  add(head, Lt([[0, 0.5], [0.09, 0.5], [0.12, 0.47], [0.12, 0.33], [0.14, 0.32]], 32), brass);
  const bulbMaterial = new T.MeshBasicMaterial({ color: "#ffe9bd" });
  const bulb = add(head, new T.SphereGeometry(0.24), bulbMaterial, 0, -0.22, 0);
  bulb.castShadow = false;
  shade.castShadow = false;

  const beamMaterial = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { a: { value: 0.05 } },
    vertexShader: "varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform float a;varying float v;void main(){gl_FragColor=vec4(1.,.72,.4,a*v*v);}",
  });
  const beam = add(head, C(0.7, 2.9, 3.9, 48, true), beamMaterial, 0, -2.4, 0);
  beam.castShadow = beam.receiveShadow = false;
  beam.raycast = () => {};

  const cord = rod(head, [0, 0.4, 0], [0, 6, 0], 0.025, black);

  return { lamp, head, cord, inner, bulbMaterial, beamMaterial };
}
