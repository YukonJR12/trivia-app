export type Film = {
  id: string;
  title: string;
  year: number;
};

/** The 25 Eon Productions films, in release order. */
export const films: Film[] = [
  { id: "dr-no", title: "Dr. No", year: 1962 },
  { id: "from-russia-with-love", title: "From Russia with Love", year: 1963 },
  { id: "goldfinger", title: "Goldfinger", year: 1964 },
  { id: "thunderball", title: "Thunderball", year: 1965 },
  { id: "you-only-live-twice", title: "You Only Live Twice", year: 1967 },
  { id: "on-her-majestys-secret-service", title: "On Her Majesty's Secret Service", year: 1969 },
  { id: "diamonds-are-forever", title: "Diamonds Are Forever", year: 1971 },
  { id: "live-and-let-die", title: "Live and Let Die", year: 1973 },
  { id: "the-man-with-the-golden-gun", title: "The Man with the Golden Gun", year: 1974 },
  { id: "the-spy-who-loved-me", title: "The Spy Who Loved Me", year: 1977 },
  { id: "moonraker", title: "Moonraker", year: 1979 },
  { id: "for-your-eyes-only", title: "For Your Eyes Only", year: 1981 },
  { id: "octopussy", title: "Octopussy", year: 1983 },
  { id: "a-view-to-a-kill", title: "A View to a Kill", year: 1985 },
  { id: "the-living-daylights", title: "The Living Daylights", year: 1987 },
  { id: "licence-to-kill", title: "Licence to Kill", year: 1989 },
  { id: "goldeneye", title: "GoldenEye", year: 1995 },
  { id: "tomorrow-never-dies", title: "Tomorrow Never Dies", year: 1997 },
  { id: "the-world-is-not-enough", title: "The World Is Not Enough", year: 1999 },
  { id: "die-another-day", title: "Die Another Day", year: 2002 },
  { id: "casino-royale", title: "Casino Royale", year: 2006 },
  { id: "quantum-of-solace", title: "Quantum of Solace", year: 2008 },
  { id: "skyfall", title: "Skyfall", year: 2012 },
  { id: "spectre", title: "Spectre", year: 2015 },
  { id: "no-time-to-die", title: "No Time to Die", year: 2021 },
];
