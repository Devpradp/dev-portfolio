/** Little bench noises. Everything is synthesised. */
export type Fx = "zip" | "paper" | "clink" | "switch" | "duck";

export function createSound() {
  let ac: AudioContext | undefined;
  let out: GainNode | undefined;
  let on = true;

  const audio = () => {
    if (!ac) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ac = new Ctor();
      out = ac.createGain();
      out.gain.value = on ? 1 : 0;
      out.connect(ac.destination);
    }
    ac.resume().catch(() => {});
    return ac;
  };

  const noise = (ac: AudioContext, d: number, f: number, g: number, t = 0, q = 0.7) => {
    const n = (ac.sampleRate * d) | 0;
    const buffer = ac.createBuffer(1, n, ac.sampleRate);
    const a = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n) * (0.5 + 0.5 * Math.sin(i / 900));
    const source = ac.createBufferSource();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = f;
    filter.Q.value = q;
    gain.gain.value = g;
    source.connect(filter).connect(gain).connect(out!);
    source.start(ac.currentTime + t);
  };

  const tone = (ac: AudioContext, f: number, d: number, g: number, t = 0, type: OscillatorType = "sine", cut = 6000) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();
    const n = ac.currentTime + t;
    osc.type = type;
    osc.frequency.value = f;
    filter.frequency.value = cut;
    gain.gain.setValueAtTime(0, n);
    gain.gain.linearRampToValueAtTime(g, n + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, n + d);
    osc.connect(filter).connect(gain).connect(out!);
    osc.start(n);
    osc.stop(n + d);
  };

  return {
    /** Call from any click, tap or key press: browsers keep audio silent until one. */
    unlock() {
      if (on) audio();
    },
    /** Must be called from a click, or the browser keeps audio suspended. */
    setOn(value: boolean) {
      on = value;
      audio();
      out!.gain.value = on ? 1 : 0;
    },
    fx(kind: Fx) {
      if (!on || !ac) return;
      if (kind === "zip") noise(ac, 0.28, 4200, 0.35, 0, 2);
      if (kind === "paper") noise(ac, 0.35, 2600, 0.3);
      if (kind === "clink") {
        tone(ac, 2100, 0.3, 0.06);
        tone(ac, 3170, 0.22, 0.04);
      }
      if (kind === "switch") noise(ac, 0.03, 3000, 0.9);
      if (kind === "duck") {
        tone(ac, 900, 0.12, 0.12, 0, "square", 2500);
        tone(ac, 1250, 0.16, 0.1, 0.1, "square", 2500);
      }
    },
    dispose() {
      ac?.close().catch(() => {});
      ac = undefined;
    },
  };
}

export type Sound = ReturnType<typeof createSound>;
