import { TriviaGame } from "@/components/TriviaGame";
import { films } from "@/data/films";

export default function Home() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <TriviaGame films={films} />
      <footer className="pointer-events-none relative z-10 px-5 pb-5 font-label text-[0.7rem] tracking-[0.22em] text-ivory/60 uppercase sm:px-10 lg:w-1/2 lg:px-[6vw]">
        Unofficial fan project.
      </footer>
    </div>
  );
}
