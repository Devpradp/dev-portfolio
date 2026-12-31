"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type RefObject } from "react";
import { useBench } from "./bench-context";
import { ui } from "@/content/bench";
import { places, shortName, type Place } from "@/content/places";
import type { Bench, View } from "@/lib/bench/scene";

const tilts = [-1.6, 1.2, 1.5, -1, 1.8];

function Prints({ place, onShow }: { place: Place; onShow?: (index: number) => void }) {
  return (
    <div className="prints">
      {place.photos.map((photo, i) => (
        <button
          key={photo.src}
          type="button"
          style={{ "--r": `${tilts[i % tilts.length]}deg` } as CSSProperties}
          onClick={onShow && (() => onShow(i))}
        >
          <Image
            src={photo.src}
            alt=""
            width={photo.width}
            height={photo.height}
            sizes="(max-aspect-ratio: 95/100) 50vw, 340px"
            style={{ objectPosition: `50% ${photo.crop}%` }}
          />
          <span>{photo.caption}</span>
        </button>
      ))}
    </div>
  );
}

interface Props {
  hydrated: boolean;
  view: View;
  bench: Bench | null;
  pins: RefObject<HTMLElement[]>;
  onPick: () => void;
}

/** The globe's panel: places, their prints, the pins and the large view. */
export default function Travels({ hydrated, view, bench, pins, onPick }: Props) {
  const { flat, shown, close } = useBench();
  const [chosen, setChosen] = useState(0);
  const [shot, setShot] = useState<number | null>(null);
  const place = places[chosen];
  const open = shown === "travel";
  const active = flat || view === "travel";
  const box = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const last = useRef(0);
  const closeButton = useRef<HTMLButtonElement>(null);

  // leaving (with Back, say) closes the large photo too
  if (shot !== null && !active) setShot(null);

  useEffect(() => {
    if (view === "travel") bench?.aimAt(place.lat, place.lon);
  }, [view, bench, place]);

  useEffect(() => {
    if (open && box.current) box.current.scrollTop = 0;
  }, [open]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (shot !== null) {
      last.current = shot;
      if (!el.open) {
        el.showModal();
        closeButton.current?.focus();
      }
    } else if (el.open) {
      el.close();
      box.current?.querySelectorAll<HTMLElement>(".prints button")[last.current]?.focus();
    }
  }, [shot]);

  const pick = (index: number) => {
    onPick();
    setChosen(index);
  };
  // pins sit on top of each other on small screens, so take the nearest to the pointer
  const nearest = (e: MouseEvent, clicked: number) => {
    if (!e.detail) return clicked; // from the keyboard
    let best = clicked;
    let distance = Infinity;
    pins.current.forEach((pin, i) => {
      const r = pin.getBoundingClientRect();
      const d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2);
      if (d < distance && d <= r.width / 2 && getComputedStyle(pin).visibility !== "hidden") {
        best = i;
        distance = d;
      }
    });
    return best;
  };
  const turn = (direction: 1 | -1) =>
    setShot((s) => (s === null ? s : (s + direction + place.photos.length) % place.photos.length));

  const onKeys = (e: KeyboardEvent<HTMLDialogElement>) => {
    // keep these from reaching the bench, where Escape would leave the globe
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setShot(null);
    }
    if (e.key === "Tab") {
      // cycle the buttons; left alone, Tab walks out into the browser's own controls
      e.preventDefault();
      e.stopPropagation();
      const buttons = [...e.currentTarget.querySelectorAll("button")];
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
      buttons[(at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
    }
    if (e.key === "ArrowLeft") turn(-1);
    if (e.key === "ArrowRight") turn(1);
  };

  const photo = shot === null ? null : place.photos[shot];

  return (
    <section
      ref={box}
      id="travel"
      className={open ? "travel on" : "travel"}
      role={open ? "dialog" : undefined}
      aria-modal={open || undefined}
      aria-labelledby="travel-title"
      tabIndex={-1}
    >
      <button type="button" className="pill back" onClick={close}>
        {ui.back}
      </button>
      <div className="pins">
        {places.map((p, i) => (
          <button
            key={p.name}
            ref={(el) => {
              if (el) pins.current[i] = el;
            }}
            type="button"
            className={p.labelBelow ? "dn" : undefined}
            aria-label={p.name}
            aria-pressed={i === chosen}
            onClick={(e) => pick(nearest(e, i))}
          >
            <span>{shortName(p)}</span>
          </button>
        ))}
      </div>
      <h2 id="travel-title">{ui.travelsTitle}</h2>
      <p className="hint">{ui.travelsHint}</p>
      <div className="places">
        {places.map((p, i) => (
          <button key={p.name} type="button" className="pill" aria-pressed={i === chosen} onClick={() => pick(i)}>
            {shortName(p)}
          </button>
        ))}
      </div>

      {hydrated ? (
        // photos load for the open place only
        active && (
          <>
            <h3>{place.name}</h3>
            <Prints place={place} onShow={setShot} />
          </>
        )
      ) : (
        // without JavaScript every place is listed; with it, CSS keeps these unloaded
        <div className="everywhere">
          {places.map((p) => (
            <div key={p.name}>
              <h3>{p.name}</h3>
              <Prints place={p} />
            </div>
          ))}
        </div>
      )}

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={ui.photo}
        onKeyDown={onKeys}
        onClose={() => setShot(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setShot(null);
        }}
      >
        {photo && (
          <>
            <figure>
              <Image
                key={photo.src}
                src={photo.src}
                alt={photo.caption}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 1000px) 85vw, 860px"
                loading="eager"
              />
              <figcaption>{photo.caption}</figcaption>
            </figure>
            <nav>
              <button type="button" className="pill" onClick={() => turn(-1)}>
                {ui.previous}
              </button>
              <button ref={closeButton} type="button" className="pill" onClick={() => setShot(null)}>
                {ui.close}
              </button>
              <button type="button" className="pill" onClick={() => turn(1)}>
                {ui.next}
              </button>
            </nav>
          </>
        )}
      </dialog>
    </section>
  );
}
