import { TriviaGame } from "@/components/TriviaGame";
import { getFilmsWithPosters } from "@/lib/tmdb";

export default async function Home() {
  const films = await getFilmsWithPosters();

  return (
    <div className="relative z-0 flex min-h-dvh flex-col">
      <main className="flex w-full max-w-xl flex-1 flex-col px-5 pt-[30svh] pb-8 lg:ml-[8vw] lg:justify-center lg:py-16">
        <h1 className="mb-6 text-sm font-semibold tracking-[0.3em] uppercase lg:mb-10">
          Bond <span className="text-gold">Trivia</span>
        </h1>
        <TriviaGame films={films} />
      </main>
      <footer className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pb-6 text-xs text-paper/60 lg:ml-[8vw]">
        <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            alt="TMDB"
            width={86}
            height={11}
          />
        </a>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </footer>
    </div>
  );
}
