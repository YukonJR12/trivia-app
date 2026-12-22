/**
 * Live questions from Open Trivia DB (https://opentdb.com).
 * Called from the browser only: the service allows one questions request per 5 seconds per IP.
 */

import { films } from "@/data/films";

const API = "https://opentdb.com";
/** Gap kept between two questions requests: the service allows one per 5 seconds, plus a margin. */
const SPACING_MS = 5500;

export type Difficulty = "easy" | "medium" | "hard";
export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export type Category = { id: number; name: string };

/** How many questions a game can have. */
export const AMOUNTS = [5, 10, 15];

/** What the player picks on the start screen. */
export type GameSettings = {
  category: number;
  difficulty: Difficulty;
  amount: number;
};

export const DEFAULT_SETTINGS: GameSettings = { category: 11, difficulty: "medium", amount: 5 };

/** The service's 24 categories, kept here in case the live list cannot be fetched. */
export const FALLBACK_CATEGORIES: Category[] = [
  { id: 9, name: "General Knowledge" },
  { id: 10, name: "Entertainment: Books" },
  { id: 11, name: "Entertainment: Film" },
  { id: 12, name: "Entertainment: Music" },
  { id: 13, name: "Entertainment: Musicals & Theatres" },
  { id: 14, name: "Entertainment: Television" },
  { id: 15, name: "Entertainment: Video Games" },
  { id: 16, name: "Entertainment: Board Games" },
  { id: 17, name: "Science & Nature" },
  { id: 18, name: "Science: Computers" },
  { id: 19, name: "Science: Mathematics" },
  { id: 20, name: "Mythology" },
  { id: 21, name: "Sports" },
  { id: 22, name: "Geography" },
  { id: 23, name: "History" },
  { id: 24, name: "Politics" },
  { id: 25, name: "Art" },
  { id: 26, name: "Celebrities" },
  { id: 27, name: "Animals" },
  { id: 28, name: "Vehicles" },
  { id: 29, name: "Entertainment: Comics" },
  { id: 30, name: "Science: Gadgets" },
  { id: 31, name: "Entertainment: Japanese Anime & Manga" },
  { id: 32, name: "Entertainment: Cartoon & Animations" },
];

/** The question shape the components use. */
export type Question = {
  id: string;
  text: string;
  /** All four answers, already in the order they are shown. */
  options: string[];
  /** The category and difficulty the service gave this question, as plain text. */
  category: string;
  difficulty: string;
  /** The right answer. One of `options`. */
  correct: string;
  /** The Bond film the wall brings to the front once answered, if the question names one. */
  filmId: string | null;
};

/** One result as Open Trivia DB sends it. Text is HTML-encoded. */
type OtdbResult = {
  type: string;
  difficulty: string;
  category: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

type OtdbResponse = {
  /** 0 success, 1 not enough questions, 2 bad request, 3 token not found, 4 token used up, 5 too many requests. */
  response_code: number;
  results: OtdbResult[];
};

type TokenResponse = { response_code: number; token?: string };

/**
 * ok: questions to play. busy: too many requests, worth trying again shortly.
 * short: not enough questions for this category, difficulty and length (code 1).
 * empty: a successful reply with no questions. error: anything else that went wrong.
 */
export type LoadResult =
  | { kind: "ok"; questions: Question[] }
  | { kind: "busy" }
  | { kind: "short" }
  | { kind: "empty" }
  | { kind: "error" };

/** Questions per difficulty in a category. They include True/False ones, so they are only a guide. */
export type QuestionCounts = Record<Difficulty, number>;

/** How long one request may take before it counts as failed. */
const TIMEOUT_MS = 10_000;

/** Too many requests (HTTP 429). */
class BusyError extends Error {}

let token: string | null = null;
let tokenRequest: Promise<string> | null = null;
/**
 * Whether the token has served any questions since it was made or reset. A token that has
 * served none and still answers "used every question" (code 4) means there are simply not
 * enough questions for that request.
 */
let tokenServed = false;
let lastQuestionsRequestAt = 0;
let gameCount = 0;
/** Where the last right answer was shown, across games, so it never repeats in a row. */
let lastCorrectPosition = -1;

/** Waits, or stops early (rejecting) when `signal` is aborted. */
export function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/** Fetches JSON, giving up after 10 seconds. Throws BusyError on HTTP 429. */
async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const limit = new AbortController();
  const timer = setTimeout(() => limit.abort(new Error("Timed out")), TIMEOUT_MS);
  const forward = () => limit.abort(signal.reason);
  signal.addEventListener("abort", forward, { once: true });
  try {
    const res = await fetch(url, { signal: limit.signal, cache: "no-store" });
    if (res.status === 429) throw new BusyError();
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", forward);
  }
}

/** One session token per visit, so a visit never sees the same question twice. */
function sessionToken(signal: AbortSignal): Promise<string> {
  if (token) return Promise.resolve(token);
  tokenRequest ??= getJson<TokenResponse>(`${API}/api_token.php?command=request`, signal)
    .then((data) => {
      if (data.response_code !== 0 || !data.token) throw new Error("No token");
      token = data.token;
      tokenServed = false;
      return data.token;
    })
    .finally(() => {
      tokenRequest = null;
    });
  return tokenRequest;
}

async function resetToken(signal: AbortSignal): Promise<void> {
  if (!token) return;
  const data = await getJson<TokenResponse>(
    `${API}/api_token.php?command=reset&token=${encodeURIComponent(token)}`,
    signal,
  );
  if (data.response_code !== 0) token = null;
  tokenServed = false;
}

async function requestQuestions(settings: GameSettings, signal: AbortSignal) {
  const t = await sessionToken(signal);
  const gap = lastQuestionsRequestAt + SPACING_MS - Date.now();
  if (gap > 0) await wait(gap, signal);
  lastQuestionsRequestAt = Date.now();
  const url =
    `${API}/api.php?amount=${settings.amount}&category=${settings.category}` +
    `&difficulty=${settings.difficulty}&type=multiple` +
    `&token=${encodeURIComponent(t)}`;
  return getJson<OtdbResponse>(url, signal);
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Shuffles the three wrong answers and puts the right one at a random position
 * that differs from the previous question's. Done once per question, so the
 * buttons never move after a tap.
 */
function placeAnswers(correct: string, wrong: string[]): string[] {
  const choices = [0, 1, 2, 3].filter((p) => p !== lastCorrectPosition);
  const position = choices[Math.floor(Math.random() * choices.length)];
  lastCorrectPosition = position;
  const options = shuffle(wrong);
  options.splice(position, 0, correct);
  return options;
}

let decoder: DOMParser | null = null;

/**
 * Turns HTML codes such as &quot; &#039; &amp; &eacute; into plain text.
 * The browser's parser reads the codes only: no markup is ever put on the page,
 * and the result is shown as ordinary React text.
 */
export function decodeHtml(text: string): string {
  if (!text.includes("&")) return text.trim();
  decoder ??= new DOMParser();
  const doc = decoder.parseFromString(`<!doctype html><body>${text}`, "text/html");
  return (doc.body.textContent ?? text).trim();
}

/** Lower case, letters and digits only, single spaces: "Dr. No" and "dr no" match. */
function simplify(text: string): string {
  return ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
}

const FILM_KEYS = films
  .map((f) => ({ id: f.id, key: simplify(f.title) }))
  // Longest titles first, so a question naming two films picks the more specific one.
  .sort((a, b) => b.key.length - a.key.length);

/** The Bond film named in the question or its right answer, if any. */
export function findFilm(question: string, correct: string): string | null {
  const text = simplify(`${question} ${correct}`);
  return FILM_KEYS.find((f) => text.includes(f.key))?.id ?? null;
}

function toQuestions(results: OtdbResult[]): Question[] {
  gameCount++;
  return results.map((r, i) => {
    const correct = decodeHtml(r.correct_answer);
    const options = placeAnswers(correct, r.incorrect_answers.map(decodeHtml));
    const text = decodeHtml(r.question);
    return {
      id: `${gameCount}-${i}`,
      text,
      category: decodeHtml(r.category ?? ""),
      difficulty: decodeHtml(r.difficulty ?? ""),
      options,
      correct,
      filmId: findFilm(text, correct),
    };
  });
}

function isValid(data: unknown): data is OtdbResponse {
  const d = data as OtdbResponse;
  return (
    typeof d === "object" &&
    d !== null &&
    typeof d.response_code === "number" &&
    Array.isArray(d.results) &&
    d.results.every(
      (r) =>
        typeof r.question === "string" &&
        typeof r.correct_answer === "string" &&
        Array.isArray(r.incorrect_answers) &&
        r.incorrect_answers.length === 3,
    )
  );
}

/**
 * Fetches a fresh set of questions for one game: one questions request, plus at
 * most two more to replace a missing or used-up token.
 * Throws only when `signal` is aborted (the player left).
 */
export async function loadQuestions(
  settings: GameSettings,
  signal: AbortSignal,
): Promise<LoadResult> {
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const data = await requestQuestions(settings, signal);
      if (!isValid(data)) return { kind: "error" };
      switch (data.response_code) {
        case 0:
          if (data.results.length === 0) return { kind: "empty" };
          tokenServed = true;
          return { kind: "ok", questions: toQuestions(data.results) };
        case 1:
          return { kind: "short" };
        case 3:
          token = null;
          continue;
        case 4:
          // With a token, the service answers 4 rather than 1 when the request asks for more
          // questions than it has. On a token that has served nothing, that is all it can mean.
          if (!tokenServed) return { kind: "short" };
          await resetToken(signal);
          continue;
        case 5:
          return { kind: "busy" };
        default:
          return { kind: "error" };
      }
    }
    return { kind: "error" };
  } catch (error) {
    if (signal.aborted) throw error;
    return error instanceof BusyError ? { kind: "busy" } : { kind: "error" };
  }
}

let categoriesRequest: Promise<Category[]> | null = null;

/** The live category list, fetched once per visit. Falls back to the built-in copy. */
export function loadCategories(): Promise<Category[]> {
  categoriesRequest ??= getJson<{ trivia_categories?: Category[] }>(
    `${API}/api_category.php`,
    new AbortController().signal,
  )
    .then((data) => {
      const list = (data.trivia_categories ?? [])
        .filter((c) => typeof c.id === "number" && typeof c.name === "string")
        .map((c) => ({ id: c.id, name: decodeHtml(c.name) }));
      return list.length > 0 ? list : FALLBACK_CATEGORIES;
    })
    .catch(() => FALLBACK_CATEGORIES);
  return categoriesRequest;
}

const countsByCategory = new Map<number, Promise<QuestionCounts | null>>();

type CountResponse = {
  category_question_count?: {
    total_easy_question_count?: number;
    total_medium_question_count?: number;
    total_hard_question_count?: number;
  };
};

/** How many questions a category has per difficulty, fetched once per category per visit. Null if unknown. */
export function loadCounts(category: number): Promise<QuestionCounts | null> {
  let request = countsByCategory.get(category);
  if (!request) {
    request = getJson<CountResponse>(`${API}/api_count.php?category=${category}`, new AbortController().signal)
      .then((data) => {
        const c = data.category_question_count;
        if (!c) return null;
        const counts = {
          easy: Number(c.total_easy_question_count),
          medium: Number(c.total_medium_question_count),
          hard: Number(c.total_hard_question_count),
        };
        return Object.values(counts).every(Number.isFinite) ? counts : null;
      })
      .catch(() => {
        // Forget the failure so a later visit to this screen can ask again.
        countsByCategory.delete(category);
        return null;
      });
    countsByCategory.set(category, request);
  }
  return request;
}
