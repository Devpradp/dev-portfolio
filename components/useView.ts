"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { sheets } from "@/content/sheets";
import type { View } from "@/lib/bench/scene";

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
};

function parse(hash: string): View {
  if (hash === "travel") return "travel";
  // the old site's #skills section lives on the About sheet now
  if (hash === "skills") return "about";
  return sheets.find((s) => s.id === hash)?.id ?? null;
}

const replace = (url: string) => {
  history.replaceState(null, "", url);
  window.dispatchEvent(new Event("hashchange"));
};

/**
 * What is open lives in the address (#projects), so the Back button closes it
 * and a link can point straight at a sheet.
 */
export function useView() {
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1), () => "");
  const view = parse(hash);
  /** Whether the history entry behind this one is the bench. */
  const pushed = useRef(false);
  useEffect(() => {
    if (!view) pushed.current = false;
  }, [view]);

  const open = useCallback((next: Exclude<View, null>) => {
    if (parse(location.hash.slice(1))) replace(`#${next}`);
    else {
      pushed.current = true;
      location.hash = next;
    }
  }, []);

  const close = useCallback(() => {
    if (!parse(location.hash.slice(1))) return;
    if (pushed.current) {
      pushed.current = false;
      history.back();
    } else replace(location.pathname + location.search);
  }, []);

  return { view, open, close };
}
