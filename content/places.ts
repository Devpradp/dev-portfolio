export interface Photo {
  src: string;
  caption: string;
  /** Which part to keep when cropped, as a percentage from the top. */
  crop: number;
}

export interface Place {
  name: string;
  lat: number;
  lon: number;
  /** Hang the pin's label below instead of above, so neighbours don't collide. */
  labelBelow?: boolean;
  photos: Photo[];
}

const photos = (slug: string, entries: [string, number][]): Photo[] =>
  entries.map(([caption, crop], i) => ({ src: `/travels/${slug}-${i + 1}.jpg`, caption, crop }));

export const places: Place[] = [
  {
    name: "New York, NY", lat: 40.71, lon: -74.01, labelBelow: true,
    photos: photos("new-york", [["By the Hudson", 24], ["Brooklyn Bridge", 34], ["Kenka", 30], ["Dinner", 52], ["Glass and red light", 45]]),
  },
  {
    name: "Toronto, Canada", lat: 43.65, lon: -79.38,
    photos: photos("toronto", [["Harbourfront", 88], ["Looking up", 40], ["Street art", 30], ["Maaya", 80], ["City at night", 40]]),
  },
  {
    name: "Kerala, India", lat: 10.1, lon: 76.4,
    photos: photos("kerala", [["The coast", 50], ["Houseboat", 63], ["Quiet river", 68], ["Market", 45], ["Mattancherry", 100]]),
  },
  {
    name: "Boston, Massachusetts", lat: 42.36, lon: -71.06,
    photos: photos("boston", [["HackHarvard", 55], ["Art Museum", 62], ["Full house", 95], ["Townhouse", 70], ["Campus", 60]]),
  },
  {
    name: "Guanacaste, Costa Rica", lat: 10.63, lon: -85.44,
    photos: photos("guanacaste", [["Dark sand beach", 58], ["Sunset walk", 45], ["Snorkeling", 95], ["Yellow birds", 50], ["Resort view", 85]]),
  },
];

export const shortName = (p: Place) => p.name.split(",")[0];
