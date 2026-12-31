export type IconName =
  | "cam" | "track" | "tag" | "doc" | "phone" | "scan" | "chip"
  | "win" | "commit" | "check" | "slides" | "lens" | "pkg";

export interface FlowStep {
  icon: IconName;
  title: string;
  text: string;
  /** Handwritten aside under the step. */
  note?: string;
}

export interface Bars {
  title: string;
  /** width is a percentage of the full bar. */
  bars: { width: number; label: string }[];
}

export interface Link {
  label: string;
  href: string;
}
