/** The symbol drawn on a film's poster. See lib/posterArt.ts. */
export type Motif =
  | "sun" | "dome" | "bar" | "bolt" | "twin" | "crown" | "diamond" | "flame" | "bullet"
  | "heart" | "orbit" | "keyhole" | "arms" | "tower" | "rays" | "seal" | "eye" | "news"
  | "globe" | "shard" | "card" | "drop" | "meteor" | "mask" | "clock";

export type Film = {
  id: string;
  title: string;
  year: number;
  motif: Motif;
};

/** The 25 Eon Productions films, in release order. Posters are drawn in code from this list. */
export const films: Film[] = [
  { id: "dr-no", title: "Dr. No", year: 1962, motif: "sun" },
  { id: "from-russia-with-love", title: "From Russia with Love", year: 1963, motif: "dome" },
  { id: "goldfinger", title: "Goldfinger", year: 1964, motif: "bar" },
  { id: "thunderball", title: "Thunderball", year: 1965, motif: "bolt" },
  { id: "you-only-live-twice", title: "You Only Live Twice", year: 1967, motif: "twin" },
  { id: "on-her-majestys-secret-service", title: "On Her Majesty's Secret Service", year: 1969, motif: "crown" },
  { id: "diamonds-are-forever", title: "Diamonds Are Forever", year: 1971, motif: "diamond" },
  { id: "live-and-let-die", title: "Live and Let Die", year: 1973, motif: "flame" },
  { id: "the-man-with-the-golden-gun", title: "The Man with the Golden Gun", year: 1974, motif: "bullet" },
  { id: "the-spy-who-loved-me", title: "The Spy Who Loved Me", year: 1977, motif: "heart" },
  { id: "moonraker", title: "Moonraker", year: 1979, motif: "orbit" },
  { id: "for-your-eyes-only", title: "For Your Eyes Only", year: 1981, motif: "keyhole" },
  { id: "octopussy", title: "Octopussy", year: 1983, motif: "arms" },
  { id: "a-view-to-a-kill", title: "A View to a Kill", year: 1985, motif: "tower" },
  { id: "the-living-daylights", title: "The Living Daylights", year: 1987, motif: "rays" },
  { id: "licence-to-kill", title: "Licence to Kill", year: 1989, motif: "seal" },
  { id: "goldeneye", title: "GoldenEye", year: 1995, motif: "eye" },
  { id: "tomorrow-never-dies", title: "Tomorrow Never Dies", year: 1997, motif: "news" },
  { id: "the-world-is-not-enough", title: "The World Is Not Enough", year: 1999, motif: "globe" },
  { id: "die-another-day", title: "Die Another Day", year: 2002, motif: "shard" },
  { id: "casino-royale", title: "Casino Royale", year: 2006, motif: "card" },
  { id: "quantum-of-solace", title: "Quantum of Solace", year: 2008, motif: "drop" },
  { id: "skyfall", title: "Skyfall", year: 2012, motif: "meteor" },
  { id: "spectre", title: "Spectre", year: 2015, motif: "mask" },
  { id: "no-time-to-die", title: "No Time to Die", year: 2021, motif: "clock" },
];
