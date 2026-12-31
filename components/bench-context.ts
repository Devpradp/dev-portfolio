"use client";

import { createContext, useContext } from "react";
import type { View } from "@/lib/bench/scene";
import type { SheetId } from "@/content/sheets";

export interface BenchState {
  /** No 3D here: everything is laid out as a normal page. */
  flat: boolean;
  /** The overlay that is on screen now. */
  shown: View;
  close: () => void;
  /** Flip to the previous or next sheet. */
  step: (from: SheetId, direction: 1 | -1) => void;
}

export const BenchContext = createContext<BenchState>({ flat: false, shown: null, close: () => {}, step: () => {} });

export const useBench = () => useContext(BenchContext);
