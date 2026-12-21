export type Question = {
  id: number;
  text: string;
  /** All four answers. The order here is not the order shown: it is shuffled per game. */
  options: [string, string, string, string];
  /** The correct answer. Must be one of `options`. */
  correct: string;
  /** `id` of the film in data/films.ts that the wall turns to once answered. */
  filmId: string;
};

export const questions: Question[] = [
  {
    id: 1,
    text: "What was the first James Bond film in the Eon series?",
    options: ["Dr. No", "From Russia with Love", "Goldfinger", "Thunderball"],
    correct: "Dr. No",
    filmId: "dr-no",
  },
  {
    id: 2,
    text: "Who played Bond in On Her Majesty's Secret Service (1969)?",
    options: ["George Lazenby", "Sean Connery", "Roger Moore", "Timothy Dalton"],
    correct: "George Lazenby",
    filmId: "on-her-majestys-secret-service",
  },
  {
    id: 3,
    text: "Which car does Q give Bond in Goldfinger?",
    options: ["Aston Martin DB5", "Lotus Esprit S1", "BMW Z3", "Aston Martin DBS"],
    correct: "Aston Martin DB5",
    filmId: "goldfinger",
  },
  {
    id: 4,
    text: "Who sang the theme song for Skyfall?",
    options: ["Adele", "Sam Smith", "Billie Eilish", "Shirley Bassey"],
    correct: "Adele",
    filmId: "skyfall",
  },
  {
    id: 5,
    text: "Who played Le Chiffre in Casino Royale (2006)?",
    options: ["Mads Mikkelsen", "Javier Bardem", "Christoph Waltz", "Rami Malek"],
    correct: "Mads Mikkelsen",
    filmId: "casino-royale",
  },
];
