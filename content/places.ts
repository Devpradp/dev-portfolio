export interface Photo {
  src: string;
  caption: string;
  /** Which part to keep when cropped, as a percentage from the top. */
  crop: number;
  width: number;
  height: number;
}

export interface Place {
  name: string;
  lat: number;
  lon: number;
  /** Hang the pin's label below instead of above, so neighbours don't collide. */
  labelBelow?: boolean;
  photos: Photo[];
}

const photos = (slug: string, entries: [caption: string, crop: number, width: number, height: number][]): Photo[] =>
  entries.map(([caption, crop, width, height], i) => ({ src: `/travels/${slug}-${i + 1}.jpg`, caption, crop, width, height }));

export const places: Place[] = [
  {
    name: "New York, NY", lat: 40.71, lon: -74.01, labelBelow: true,
    photos: photos("new-york", [["By the Hudson", 24, 1200, 1600], ["Brooklyn Bridge", 34, 1200, 1600], ["Kenka", 30, 1200, 1600], ["Dinner", 52, 1200, 1600], ["Glass and red light", 45, 1200, 1600]]),
  },
  {
    name: "Toronto, Canada", lat: 43.65, lon: -79.38,
    photos: photos("toronto", [["Harbourfront", 88, 1386, 1600], ["Looking up", 40, 1200, 1600], ["Street art", 30, 1200, 1600], ["Maaya", 80, 1315, 1600], ["City at night", 40, 1200, 1600]]),
  },
  {
    name: "Kerala, India", lat: 10.1, lon: 76.4,
    photos: photos("kerala", [["The coast", 50, 1600, 999], ["Houseboat", 63, 1200, 1600], ["Quiet river", 68, 1200, 1600], ["Market", 45, 1200, 1600], ["Mattancherry", 100, 1200, 1600]]),
  },
  {
    name: "Boston, Massachusetts", lat: 42.36, lon: -71.06,
    photos: photos("boston", [["HackHarvard", 55, 1200, 1600], ["Art Museum", 62, 1200, 1600], ["Full house", 95, 1200, 1600], ["Townhouse", 70, 1200, 1600], ["Campus", 60, 1200, 1600]]),
  },
  {
    name: "Guanacaste, Costa Rica", lat: 10.63, lon: -85.44,
    photos: photos("guanacaste", [["Dark sand beach", 58, 1200, 1600], ["Sunset walk", 45, 1200, 1600], ["Snorkeling", 95, 1200, 1600], ["Yellow birds", 50, 1200, 1600], ["Resort view", 85, 1200, 1600]]),
  },
];

export const shortName = (p: Place) => p.name.split(",")[0];
