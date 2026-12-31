"use client";

import { useEffect, useRef } from "react";
import { drawInk } from "@/lib/ink";

/**
 * The hand-drawn lines over a sheet. Draws into its parent element, and
 * redraws when that resizes. The pen animates each time `active` turns on.
 */
export default function Ink({ active }: { active: boolean }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    const body = svg?.parentElement;
    if (!svg || !body || !active) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    const draw = () => {
      if (!body.clientWidth) return;
      // Empty the layer first so its old size can't stretch the body.
      svg.setAttribute("width", "0");
      svg.setAttribute("height", "0");
      svg.innerHTML = "";
      drawInk(body, svg);
      body.classList.add("inked");
    };

    svg.classList.toggle("drawing", !calm);
    draw();
    timer = window.setTimeout(() => svg.classList.remove("drawing"), 2000);

    let width = body.clientWidth;
    let height = body.clientHeight;
    const ro = new ResizeObserver(() => {
      if (body.clientWidth === width && body.clientHeight === height) return;
      width = body.clientWidth;
      height = body.clientHeight;
      draw();
    });
    ro.observe(body);
    // Line breaks move when the web fonts arrive.
    let gone = false;
    document.fonts.ready.then(() => !gone && draw());

    return () => {
      gone = true;
      ro.disconnect();
      clearTimeout(timer);
    };
  }, [active]);

  return <svg ref={ref} className="ink" aria-hidden="true" />;
}
