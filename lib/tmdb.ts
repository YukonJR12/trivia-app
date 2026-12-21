import { cacheLife } from "next/cache";
import { films, type Film } from "@/data/films";

export type FilmWithPoster = Film & {
  /** Public TMDB image URL, or `null` when there is no token or no match. */
  posterUrl: string | null;
};

type TmdbSearchResult = {
  title?: string;
  original_title?: string;
  release_date?: string;
  poster_path?: string | null;
};

const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]/g, "");

async function findPoster(film: Film, token: string): Promise<string | null> {
  const url = new URL("https://api.themoviedb.org/3/search/movie");
  url.searchParams.set("query", film.title);
  url.searchParams.set("primary_release_year", String(film.year));
  url.searchParams.set("include_adult", "false");

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, accept: "application/json" },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as { results?: TmdbSearchResult[] };
  const wanted = normalise(film.title);
  // Match on title AND release year, so Casino Royale (2006) never becomes the 1967 film.
  const match = data.results?.find(
    (r) =>
      (normalise(r.title ?? "") === wanted || normalise(r.original_title ?? "") === wanted) &&
      r.release_date?.startsWith(String(film.year)),
  );
  return match?.poster_path ? `https://image.tmdb.org/t/p/w342${match.poster_path}` : null;
}

/**
 * Runs on the server only. The token is read here and never sent to the browser:
 * only the resulting public image URLs are.
 */
export async function getFilmsWithPosters(): Promise<FilmWithPoster[]> {
  "use cache";
  cacheLife("days");

  const token = process.env.TMDB_READ_TOKEN;
  if (!token) return films.map((film) => ({ ...film, posterUrl: null }));

  return Promise.all(
    films.map(async (film) => ({
      ...film,
      posterUrl: await findPoster(film, token).catch(() => null),
    })),
  );
}
