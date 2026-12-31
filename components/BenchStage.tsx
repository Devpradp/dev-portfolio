"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createBench, type Bench, type BenchOptions } from "@/lib/bench/scene";

export type StageProps = Omit<BenchOptions, "host" | "grain" | "tip" | "links" | "pins"> & {
  grain: RefObject<HTMLDivElement | null>;
  tip: RefObject<HTMLDivElement | null>;
  links: RefObject<BenchOptions["links"]>;
  pins: RefObject<HTMLElement[]>;
  onBench: (bench: Bench | null) => void;
};

/** Holds the canvas. Loaded in the browser only, and torn down completely. */
export default function BenchStage(props: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const abort = new AbortController();
    let bench: Bench | null = null;
    const { grain, tip, links, pins, sound } = latest.current;

    createBench(
      {
        host: host.current!,
        grain: grain.current!,
        tip: tip.current!,
        links: links.current,
        pins: pins.current,
        sound,
        onOpen: (view) => latest.current.onOpen(view),
        onRecord: () => latest.current.onRecord(),
        onLamp: (lit) => latest.current.onLamp(lit),
        onReady: () => latest.current.onReady(),
        onLost: () => latest.current.onLost(),
      },
      abort.signal,
    )
      .then((created) => {
        if (!created) return;
        if (abort.signal.aborted) return created.dispose();
        bench = created;
        latest.current.onBench(created);
      })
      .catch((error) => {
        console.warn("The 3D bench can’t be drawn here:", error);
        if (!abort.signal.aborted) latest.current.onLost();
      });

    return () => {
      abort.abort();
      bench?.dispose();
      latest.current.onBench(null);
    };
  }, []);

  return <div ref={host} className="stage" />;
}
