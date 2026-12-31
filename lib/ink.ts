/**
 * The pen: sketchy lines measured from the live layout.
 * Markup hooks: data-box draws a box, data-ar="id" an arrow, <em> circles a figure.
 */
export function drawInk(body: HTMLElement, svg: SVGSVGElement) {
  let seed = 11;
  const rn = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const base = body.getBoundingClientRect();
  const W = body.clientWidth;
  const H = body.scrollHeight;
  type Rect = { x: number; y: number; w: number; h: number };
  const rc = (e: Element): Rect => {
    const q = e.getBoundingClientRect();
    return { x: q.left - base.left, y: q.top - base.top, w: q.width, h: q.height };
  };

  let out = "";
  const P = (d: string, c = "", y = 0) => {
    const length = c.includes("d") ? "" : ' pathLength="1"';
    const delay = Math.min(0.9, 0.08 + (y / Math.max(700, innerHeight)) * 0.7).toFixed(2);
    out += `<path${length} class="${c}" style="--t:${delay}s" d="${d}"/>`;
  };
  const L = (a: number, b: number, c: number, d: number, k = "", n = 2) => {
    const j = Math.min(2, 0.6 + Math.hypot(c - a, d - b) * 0.006);
    const f = (v: number) => v.toFixed(1);
    for (let i = 0; i < n; i++)
      P(
        `M${f(a + rn() * j)} ${f(b + rn() * j)}Q${f((a + c) / 2 + rn() * j * 1.5)} ${f((b + d) / 2 + rn() * j * 1.5)} ${f(c + rn() * j)} ${f(d + rn() * j)}`,
        k,
        b,
      );
  };
  const box = (q: Rect, k = "") => {
    const e = k ? 0 : 3;
    const n = k ? 1 : 2;
    L(q.x - e, q.y, q.x + q.w + e, q.y, k, n);
    L(q.x + q.w, q.y - e, q.x + q.w, q.y + q.h + e, k, n);
    L(q.x + q.w + e, q.y + q.h, q.x - e, q.y + q.h, k, n);
    L(q.x, q.y + q.h + e, q.x, q.y - e, k, n);
  };
  const arrow = (a: number, b: number, c: number, d: number, bow = 0, k = "") => {
    const mx = (a + c) / 2 - (d - b) * bow;
    const my = (b + d) / 2 + (c - a) * bow;
    P(`M${a} ${b}Q${mx} ${my} ${c} ${d}`, k, b);
    const t = Math.atan2(d - my, c - mx);
    for (const s of [-0.5, 0.5]) L(c, d, c - Math.cos(t + s) * 11, d - Math.sin(t + s) * 11, k, 1);
  };

  body.querySelectorAll<HTMLElement>("[data-box]").forEach((e) => {
    const q = rc(e);
    box(q, "dash" in e.dataset ? "d" : "");
    if (e.dataset.hatch === "1")
      for (let x = -q.h; x < q.w; x += 9) {
        const x0 = Math.max(0, x);
        const x1 = Math.min(q.w, x + q.h);
        if (x1 > x0) L(q.x + x0, q.y + q.h - (x0 - x), q.x + x1, q.y + q.h - (x1 - x), "f", 1);
      }
    if ("x" in e.dataset) {
      L(q.x, q.y, q.x + q.w, q.y + q.h, "f", 1);
      L(q.x + q.w, q.y, q.x, q.y + q.h, "f", 1);
    }
    if ("pull" in e.dataset) box({ x: q.x + q.w / 2 - 32, y: q.y - 4, w: 64, h: 9 });
  });
  body.querySelectorAll("[data-line]").forEach((e) => {
    const q = rc(e);
    L(q.x, q.y + q.h / 2, q.x + q.w, q.y + q.h / 2, "d", 1);
  });
  body.querySelectorAll(".flow").forEach((f) => {
    const n = [...f.querySelectorAll(".nd")].map(rc);
    n.slice(1).forEach((q, i) => {
      const p = n[i];
      if (Math.abs(p.y - q.y) < 4) arrow(p.x + p.w + 7, p.y + p.h / 2, q.x - 8, q.y + q.h / 2, 0.07);
      else arrow(p.x + 24, p.y + p.h + 6, q.x + 24, q.y - 7, 0.04);
    });
  });
  body.querySelectorAll(".cell .nt").forEach((e) => {
    const n = rc(e.previousElementSibling!);
    const q = rc(e);
    if (W > 700) arrow(q.x + q.w / 2 + 16, q.y + 38, n.x + n.w / 2, n.y + n.h + 8, 0.25, "y");
  });
  body.querySelectorAll<HTMLElement>("[data-ar]").forEach((e) => {
    const target = body.querySelector(`#${e.dataset.ar}`);
    if (!target) return;
    const q = rc(e);
    const t = rc(target);
    if (e.classList.contains("nt")) {
      if (t.x > q.x + q.w) arrow(q.x + q.w + 10, q.y + q.h / 2, t.x - 12, t.y + t.h * 0.62, 0.16, "y");
    } else arrow(q.x + q.w / 2, q.y + q.h / 2, t.x - 8, t.y + t.h / 2, 0);
  });
  body.querySelectorAll("em").forEach((e) => {
    const q = rc(e);
    const cx = q.x + q.w / 2;
    const cy = q.y + q.h / 2;
    const a = q.w / 2 + 9;
    const h = q.h / 2 + 4;
    let d = "";
    for (let i = 0; i <= 26; i++) {
      const t = -2.4 + (i / 26) * 6.9;
      const g = 1 + i * 0.003;
      d += `${i ? "L" : "M"}${(cx + Math.cos(t) * a * g + rn() * 0.5).toFixed(1)} ${(cy + Math.sin(t) * h * g + rn() * 0.5).toFixed(1)}`;
    }
    P(d, "y", cy);
  });

  svg.setAttribute("width", String(W));
  svg.setAttribute("height", String(H));
  svg.innerHTML = out;
}
