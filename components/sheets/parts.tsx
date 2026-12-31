import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { Bars, FlowStep, IconName, Link } from "@/content/diagrams";

const ICONS: Record<IconName, string> = {
  cam: "M6 14h26v14H6zM32 18l8-4v14l-8-4M16 28v10H6",
  track: "M6 14V6h8M34 6h8v8M42 34v8h-8M14 42H6v-8M24 12a5 5 0 1 0 .1 0M14 36c0-16 20-16 20 0",
  tag: "M6 22L22 6h18v18L24 40zM33 14h.1",
  doc: "M10 6h20l8 8v28H10zM16 20h16M16 27h16M16 34h10",
  phone: "M12 6h8l4 10-6 4c2 5 5 8 10 10l4-6 10 4v8c0 4-6 6-10 4C18 36 10 26 8 14c0-4 2-8 4-8z",
  scan: "M10 8h28v32H10zM4 24h40M16 15h16M16 32h10",
  chip: "M14 14h20v20H14zM20 14V6M28 14V6M20 42v-8M28 42v-8M14 20H6M14 28H6M42 20h-8M42 28h-8",
  win: "M5 8h38v32H5zM5 16h38M10 12h.1M15 12h.1M12 24h14M12 31h20",
  commit: "M4 24h12M32 24h12M24 16a8 8 0 1 0 .1 0",
  check: "M8 26l11 11L41 11",
  slides: "M6 10h28v20H6zM12 10V5h28v20h-6M14 26v-6M20 26V16M26 26v-8",
  lens: "M20 8a12 12 0 1 0 .1 0M29 29l12 12",
  pkg: "M6 14l18-8 18 8v20l-18 8-18-8zM6 14l18 8 18-8M24 22v20",
};

export function Flow({ steps }: { steps: FlowStep[] }) {
  return (
    <div className="flow">
      {steps.map((s) => (
        <div className="cell" key={s.title}>
          <div className="nd" data-box>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path d={ICONS[s.icon]} />
            </svg>
            <b>{s.title}</b>
            <span>{s.text}</span>
          </div>
          {s.note && <div className="nt">{s.note}</div>}
        </div>
      ))}
    </div>
  );
}

export function BarChart({ title, bars }: Bars) {
  return (
    <div className="ms">
      <h4>{title}</h4>
      {bars.map((b, i) => (
        <div key={b.label} className={b.width > 60 ? "in" : undefined} style={{ "--w": `${b.width}%` } as CSSProperties}>
          <i data-box data-hatch={i} />
          <span>{b.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Wraps each listed phrase in <em>, which the pen circles. */
function circled(text: string, phrases: string[]): ReactNode {
  const phrase = phrases.find((p) => text.includes(p));
  if (!phrase) return text;
  const [before, ...after] = text.split(phrase);
  return (
    <Fragment>
      {before}
      <em>{phrase}</em>
      {circled(after.join(phrase), phrases.filter((p) => p !== phrase))}
    </Fragment>
  );
}

export function Item(props: {
  title: string;
  subtitle: string;
  meta: string;
  figure?: ReactNode;
  bullets: string[];
  circle: string[];
  links?: Link[];
  side?: ReactNode;
}) {
  return (
    <div className="item">
      <div className="hd">
        <div>
          <h3>{props.title}</h3>
          {props.subtitle}
        </div>
        <span>{props.meta}</span>
      </div>
      {props.figure}
      <div className={props.side ? "two" : undefined}>
        <div>
          <ul>
            {props.bullets.map((b) => (
              <li key={b}>{circled(b, props.circle)}</li>
            ))}
          </ul>
          {props.links?.map((l) => (
            <a className="go" key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
              <span className="sr-only"> ({props.title})</span>
            </a>
          ))}
        </div>
        {props.side}
      </div>
    </div>
  );
}
