type ResultScreenProps = {
  score: number;
  total: number;
  onPlayAgain: () => void;
  /** Back to the start screen to pick another category or difficulty. */
  onChangeMission: () => void;
};

/** Rank by share of right answers: under 40%, 40-79%, 80-99%, 100%. */
function rank(score: number, total: number): string {
  const percent = total > 0 ? (score / total) * 100 : 0;
  if (percent >= 100) return "Double-O status";
  if (percent >= 80) return "Senior agent";
  if (percent >= 40) return "Field agent";
  return "Desk duty";
}

export function ResultScreen({ score, total, onPlayAgain, onChangeMission }: ResultScreenProps) {
  return (
    <section aria-labelledby="result-heading" className="rise flex flex-col items-start gap-5 sm:gap-7">
      <p className="font-label text-xs tracking-[0.25em] text-ivory/80 uppercase sm:text-sm">Debrief</p>
      <h2
        id="result-heading"
        data-testid="final-score"
        className="flex items-baseline gap-4 font-display leading-none"
      >
        <span className="text-[7rem] font-medium text-gold sm:text-[11rem]">{score}</span>{" "}
        <span className="text-2xl text-ivory/80 italic sm:text-4xl">out of {total}</span>
      </h2>
      <div className="flex items-center gap-4">
        {/* One of the few red details: the seal beside the rank. */}
        <span aria-hidden="true" className="block h-3 w-3 rotate-45 bg-red" />
        <p className="font-label text-xs tracking-[0.25em] text-ivory/80 uppercase">Rank</p>
        <p data-testid="rank" className="font-display text-3xl italic sm:text-4xl">
          {rank(score, total)}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-3">
        <button
          type="button"
          autoFocus
          onClick={onPlayAgain}
          className="cursor-pointer bg-gold px-7 py-3.5 text-sm font-semibold tracking-[0.2em] text-ink uppercase transition-colors duration-500 ease-confident hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ivory"
        >
          Play again
        </button>
        <button
          type="button"
          onClick={onChangeMission}
          className="cursor-pointer border border-gold px-7 py-3.5 text-sm font-semibold tracking-[0.2em] text-ivory uppercase transition-colors duration-500 ease-confident hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ivory"
        >
          Change mission
        </button>
      </div>
    </section>
  );
}
