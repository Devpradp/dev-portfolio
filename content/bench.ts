/** Company names drawn on the Experience blueprint, oldest first. */
export const jobShortNames = ["Kapsch", "UB", "OneAuris"];

/** The maker's labels painted on two of the objects. */
export const labels = { tapeLength: "5 m", projector: "LovaSlide" };

/** Every word on the bench itself: buttons, tooltips and tags. */
export const ui = {
  lampOn: "Lamp on",
  lampOff: "Lamp off",
  soundOn: "Sound on",
  soundOff: "Sound off",
  back: "Back to bench",
  previous: "Previous",
  next: "Next",
  close: "Close",
  sheetsNav: "Blueprints",
  travelsTitle: "Places I’ve been",
  travelsHint: "Drag the globe or pick a pin.",
  travelsTag: "Travels",
  photo: "Photo",
  nowPlaying: "Now playing",
  playRecord: "Play the record",
  stopRecord: "Stop the record",
  play: "Play",
  pause: "Pause",
  seek: "Seek",
  songLink: "Open on Spotify",
  songFailed: "The song didn’t load.",
  minimizePlayer: "Minimize the player",
  expandPlayer: "Show the full player",
};

export const tips = {
  readSheet: (title: string) => `Read ${title.toLowerCase()}`,
  open: (label: string) => `Open ${label}`,
  email: "dev.pradeep@outlook.com",
  lampOn: "Switch the lamp on",
  lampOff: "Switch the lamp off",
  eden: "EDEN: this camera is watching you",
  lova: "LovaSlide: a deck, projected",
  mug: "Still warm",
  duck: "Explain the bug to the duck",
  duckQuips: ["Have you tried reading the error?", "Works on my bench.", "It was the cache."],
  travels: "Places I’ve been",
};
