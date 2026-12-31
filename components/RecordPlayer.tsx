"use client";

import { useEffect, useRef, useState } from "react";
import { ui } from "@/content/bench";
import { song } from "@/content/profile";

/* the parts of Spotify's iFrame API used here */
interface Controller {
  addListener(event: "ready", listener: () => void): void;
  addListener(event: "playback_update", listener: (e: { data: { isPaused: boolean; isBuffering: boolean } }) => void): void;
  play(): void;
  destroy(): void;
}
interface IFrameAPI {
  createController(
    element: HTMLElement,
    options: { uri: string; width: string; height: number },
    callback: (controller: Controller) => void,
  ): void;
}
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let loading: Promise<IFrameAPI> | null = null;

/** Loaded the first time the record is played, never before. */
function loadSpotify() {
  loading ??= new Promise<IFrameAPI>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      loading = null;
      script.remove();
      reject(new Error("Spotify’s player didn’t load"));
    };
    const timer = setTimeout(fail, 8000);
    window.onSpotifyIframeApiReady = (api) => {
      clearTimeout(timer);
      resolve(api);
    };
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => {
      clearTimeout(timer);
      fail();
    };
    document.body.append(script);
  });
  return loading;
}

interface Props {
  /** The record is on the player: show Spotify. */
  on: boolean;
  onPlaying: (playing: boolean) => void;
  onClose: () => void;
}

export default function RecordPlayer({ on, onPlaying, onClose }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = host.current;
    if (!on || !box) return;
    let gone = false;
    let controller: Controller | null = null;

    loadSpotify().then(
      (api) => {
        if (gone) return;
        setFailed(false);
        // Spotify swaps this element for its iframe
        const slot = document.createElement("div");
        box.replaceChildren(slot);
        api.createController(slot, { uri: `spotify:track:${song.id}`, width: "100%", height: 80 }, (created) => {
          if (gone) return created.destroy();
          controller = created;
          box.querySelector("iframe")?.setAttribute("title", `${song.title} on Spotify`);
          created.addListener("ready", () => created.play());
          created.addListener("playback_update", ({ data }) => {
            if (!gone) onPlaying(!data.isPaused && !data.isBuffering);
          });
        });
      },
      () => {
        if (!gone) setFailed(true);
      },
    );

    return () => {
      gone = true;
      controller?.destroy();
      box.replaceChildren();
      onPlaying(false);
    };
  }, [on, onPlaying]);

  return (
    <section id="song" className={on ? "on" : undefined} aria-label={ui.nowPlaying}>
      <div ref={host} hidden={failed} />
      {failed && (
        <p>
          <b>{song.title}</b>
          {song.artists}
          <br />
          <a href={`https://open.spotify.com/track/${song.id}`} target="_blank" rel="noopener noreferrer">
            {ui.songFallback}
          </a>
        </p>
      )}
      <button type="button" aria-label={ui.stopRecord} onClick={onClose}>
        ×
      </button>
    </section>
  );
}
