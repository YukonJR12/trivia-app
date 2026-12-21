type ResultScreenProps = {
  score: number;
  total: number;
  onPlayAgain: () => void;
};

function verdict(score: number, total: number): string {
  if (score === total) return "A perfect mission.";
  if (score >= total - 1) return "Very nearly flawless.";
  if (score >= Math.ceil(total / 2)) return "A respectable debrief.";
  return "Back to training.";
}

export function ResultScreen({ score, total, onPlayAgain }: ResultScreenProps) {
  return (
    <section aria-labelledby="result-heading" className="flex flex-col items-start gap-6">
      <p className="font-mono text-xs tracking-widest text-paper/60 uppercase">Final score</p>
      <h2 id="result-heading" data-testid="final-score" className="text-6xl font-semibold tracking-tight sm:text-8xl">
        <span className="text-gold">{score}</span>
        <span className="text-paper/50"> out of {total}</span>
      </h2>
      <p className="text-lg text-paper/80">{verdict(score, total)}</p>
      <button
        type="button"
        autoFocus
        onClick={onPlayAgain}
        className="cursor-pointer rounded-sm bg-gold px-6 py-3 text-sm font-semibold tracking-widest text-ink uppercase transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
      >
        Play again
      </button>
    </section>
  );
}
