"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FocusEvent, type MouseEvent, type ReactNode } from "react";
import { BenchContext } from "./bench-context";
import Travels from "./Travels";
import RecordPlayer from "./RecordPlayer";
import { useView } from "./useView";
import type { StageProps } from "./BenchStage";
import { createSound } from "@/lib/bench/sound";
import type { Bench, View } from "@/lib/bench/scene";
import { ui } from "@/content/bench";
import { links, profile, type LinkId } from "@/content/profile";
import { sheets, type SheetId } from "@/content/sheets";

const BenchStage = dynamic<StageProps>(
  () =>
    import("./BenchStage").catch(() => ({
      // the 3D code didn't arrive: fall back to the normal page
      default: function Unavailable({ onLost }: StageProps) {
        useEffect(() => onLost(), [onLost]);
        return null;
      },
    })),
  { ssr: false },
);

const never = () => () => {};
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Workbench({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(never, () => true, () => false);
  const { view, open, close } = useView();
  const [flat, setFlat] = useState(false);
  const [ready, setReady] = useState(false);
  const [bench, setBench] = useState<Bench | null>(null);
  const [lit, setLit] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [revealed, setRevealed] = useState<View>(null);
  const shown = !flat && revealed === view ? view : null;

  const [sound] = useState(createSound);
  useEffect(() => () => sound.dispose(), [sound]);
  // sound starts on, but can only begin once the visitor has touched the page
  useEffect(() => {
    // pointerup as well: a finger going down doesn't count, lifting it does
    const events = ["pointerdown", "pointerup", "keydown"] as const;
    events.forEach((type) => window.addEventListener(type, sound.unlock, true));
    return () => events.forEach((type) => window.removeEventListener(type, sound.unlock, true));
  }, [sound]);

  const grain = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const anchors = useRef({} as Record<LinkId, HTMLAnchorElement>);
  const pins = useRef<HTMLElement[]>([]);
  const readyRef = useRef(false);

  const lose = useCallback(() => {
    setFlat(true);
    setReady(false);
    readyRef.current = false;
  }, []);
  const onReady = useCallback(() => {
    setReady(true);
    readyRef.current = true;
  }, []);
  const [record, setRecord] = useState(false);
  const [playing, setPlaying] = useState(false);
  const onRecord = useCallback(() => setRecord((on) => !on), []);
  const stopRecord = useCallback(() => {
    // closing the player must not strand keyboard focus inside it
    if (document.getElementById("song")?.contains(document.activeElement)) {
      document.querySelector<HTMLElement>("[data-record]")?.focus({ preventScroll: true });
    }
    setRecord(false);
  }, []);
  useEffect(() => {
    bench?.setPlaying(playing);
  }, [bench, playing]);
  useEffect(() => {
    bench?.setRecordOpen(record);
  }, [bench, record]);

  /* the overlay appears once the camera has flown there */
  useEffect(() => {
    if (!view) return;
    const delay = readyRef.current && !calm() ? (view === "travel" ? 900 : 1000) : 0;
    const timer = setTimeout(() => setRevealed(view), delay);
    return () => {
      clearTimeout(timer);
      setRevealed(null);
    };
  }, [view]);

  // braces matter: an effect must not return whatever these methods return
  useEffect(() => {
    bench?.setView(view);
  }, [bench, view]);
  useEffect(() => {
    bench?.setCovered(shown !== null && shown !== "travel");
  }, [bench, shown, view]);

  // falling back to the flat page changes the layout, so go to where the visitor was
  useEffect(() => {
    if (flat && view) document.getElementById(view)?.scrollIntoView();
  }, [flat, view]);

  /* focus goes into what opened, and back to its button afterwards */
  const previous = useRef<View>(null);
  useEffect(() => {
    if (flat) return;
    if (shown) {
      document.getElementById(shown)?.focus({ preventScroll: true });
      previous.current = shown;
    } else if (!view && previous.current) {
      document.querySelector<HTMLElement>(`[data-open="${previous.current}"]`)?.focus({ preventScroll: true });
      previous.current = null;
    }
  }, [shown, view, flat]);

  useEffect(() => {
    if (flat || !view) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === "Escape") return close();
      const box = shown && document.getElementById(shown);
      if (e.key !== "Tab" || !box) return;
      // the record player sits over the sheet, so it belongs in the same loop
      const items = [...box.querySelectorAll<HTMLElement>("button, a[href]"), ...document.querySelectorAll<HTMLElement>("#song.on :is(button, input, a)")].filter(
        (el) => el.getClientRects().length > 0,
      );
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === box)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && (active === last || (!box.contains(active) && !items.includes(active as HTMLElement)))) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flat, view, shown, close]);

  const step = useCallback(
    (from: SheetId, direction: 1 | -1) => {
      const i = sheets.findIndex((s) => s.id === from);
      open(sheets[(i + direction + sheets.length) % sheets.length].id);
    },
    [open],
  );
  const context = useMemo(() => ({ flat, shown, close, step }), [flat, shown, close, step]);

  const openFromNav = (id: Exclude<View, null>) => (e: MouseEvent) => {
    // on the flat page these are ordinary jump links
    if (flat || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(id);
  };
  /* lift the object for keyboard focus only: focus handed back after a click shouldn't */
  const highlight = (target: Parameters<Bench["highlight"]>[0]) => (e: FocusEvent<HTMLElement>) => {
    if (e.currentTarget.matches(":focus-visible")) bench?.highlight(target);
  };
  const navItems = [...sheets.map((s) => ({ id: s.id, label: s.title })), { id: "travel" as const, label: ui.travelsTitle }];

  return (
    <BenchContext.Provider value={context}>
      <main
        className="bench"
        data-hydrated={hydrated || undefined}
        data-flat={flat || undefined}
        data-ready={ready || undefined}
        data-zoomed={(!flat && view !== null) || undefined}
        data-playing={record || undefined}
      >
        {hydrated && !flat && (
          <BenchStage
            grain={grain}
            tip={tip}
            links={anchors}
            pins={pins}
            sound={sound}
            onBench={setBench}
            onOpen={open}
            onRecord={onRecord}
            onLamp={setLit}
            onReady={onReady}
            onLost={lose}
          />
        )}
        <div className="shade" />
        <div className="grain" ref={grain} />

        <header className="masthead">
          <h1>{profile.name}</h1>
          <p>{profile.tagline}</p>
        </header>

        {ready && (
          <div className="ctl">
            <button type="button" onClick={() => bench?.toggleLamp()}>
              {lit ? ui.lampOff : ui.lampOn}
            </button>
            <button
              type="button"
              onClick={() => {
                sound.setOn(!soundOn);
                setSoundOn(!soundOn);
              }}
            >
              {soundOn ? ui.soundOff : ui.soundOn}
            </button>
          </div>
        )}

        <div className="menu">
          <nav aria-label={ui.sheetsNav}>
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-open={item.id}
                onClick={openFromNav(item.id)}
                onFocus={highlight(item.id)}
                onBlur={() => bench?.highlight(null)}
              >
                {item.label}
              </a>
            ))}
            {hydrated && (
              <button
                type="button"
                data-record=""
                onClick={onRecord}
                onFocus={highlight("deck")}
                onBlur={() => bench?.highlight(null)}
              >
                {record ? ui.stopRecord : ui.playRecord}
              </button>
            )}
          </nav>
          <div className="links">
            {links.map((link) => {
              const external = !link.href.startsWith("mailto:");
              return (
                <a
                  key={link.id}
                  ref={(el) => {
                    if (el) anchors.current[link.id] = el;
                  }}
                  href={link.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={link.label}
                >
                  <span>{link.label}</span>
                </a>
              );
            })}
          </div>
        </div>
        <div className="tip" ref={tip} role="status" />

        {children}
        <Travels hydrated={hydrated} view={view} bench={bench} pins={pins} onPick={() => sound.fx("clink")} />
        <RecordPlayer on={record} muted={!soundOn} onPlaying={setPlaying} onClose={stopRecord} />
      </main>
    </BenchContext.Provider>
  );
}
