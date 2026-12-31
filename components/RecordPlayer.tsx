"use client";

import { useEffect, useRef, useState } from "react";
import { ui } from "@/content/bench";
import { song } from "@/content/profile";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

interface Props {
  /** The record is on the player: show the controls and play. */
  on: boolean;
  /** The bench's sound switch, which silences the song too. */
  muted: boolean;
  onPlaying: (playing: boolean) => void;
  onClose: () => void;
}

export default function RecordPlayer({ on, muted, onPlaying, onClose }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [failed, setFailed] = useState(false);
  // kept while the page is open, so it comes back the size the visitor left it
  const [small, setSmall] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!on || !player) return;
    // every time the record goes on, the needle drops at the start
    if (player.error) player.load();
    player.currentTime = 0;
    // if the browser refuses to start it, the play button is there
    player.play().catch(() => {});
    return () => player.pause();
  }, [on]);

  const update = (playing: boolean) => {
    setPaused(!playing);
    onPlaying(playing);
  };
  const toggle = () => {
    const player = audio.current;
    if (!player) return;
    if (player.paused) player.play().catch(() => {});
    else player.pause();
  };

  const playButton = (
    <button type="button" aria-label={paused ? ui.play : ui.pause} onClick={toggle}>
      {paused ? "▶\uFE0E" : "❚❚"}
    </button>
  );

  return (
    <section id="song" className={[on && "on", small && "small"].filter(Boolean).join(" ")} aria-label={ui.nowPlaying}>
      <audio
        ref={audio}
        src={song.src}
        preload="none"
        muted={muted}
        onPlaying={() => {
          setFailed(false);
          update(true);
        }}
        onWaiting={() => onPlaying(false)}
        onPause={() => update(false)}
        onEnded={() => update(false)}
        onError={() => setFailed(true)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => setLength(e.currentTarget.duration || 0)}
      />
      <p>
        <b>{song.title}</b>
        {!small && song.artists}
      </p>
      <div>
        {small && !failed && playButton}
        <button type="button" aria-label={small ? ui.expandPlayer : ui.minimizePlayer} onClick={() => setSmall(!small)}>
          {small ? "▴" : "–"}
        </button>
        <button type="button" aria-label={ui.stopRecord} onClick={onClose}>
          ×
        </button>
      </div>
      {failed ? (
        <p className="wide">{ui.songFailed}</p>
      ) : small ? null : (
        <div className="wide">
          {playButton}
          <input
            type="range"
            aria-label={ui.seek}
            aria-valuetext={`${clock(time)} / ${clock(length)}`}
            min={0}
            max={length || 1}
            step={1}
            value={time}
            disabled={!length}
            onChange={(e) => {
              if (!audio.current) return;
              audio.current.currentTime = Number(e.target.value);
              setTime(Number(e.target.value));
            }}
          />
          <span>
            {clock(time)} / {clock(length)}
          </span>
        </div>
      )}
      {!small && (
        <a className="wide" href={`https://open.spotify.com/track/${song.id}`} target="_blank" rel="noopener noreferrer">
          {ui.songLink}
        </a>
      )}
    </section>
  );
}
