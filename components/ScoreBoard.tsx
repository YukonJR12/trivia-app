type ScoreBoardProps = {
  score: number;
  /** 1-based number of the question on screen. */
  questionNumber: number;
  total: number;
};

/** "Mission 1 of 5" and a row of chips that turn gold for each right answer. */
export function ScoreBoard({ score, questionNumber, total }: ScoreBoardProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-y border-gold/30 py-3 font-label">
      <p className="text-xs tracking-[0.25em] text-ivory/80 uppercase sm:text-sm">
        Mission <span data-testid="question-number">{questionNumber}</span> of {total}
      </p>
      <div className="flex items-center gap-3">
        <span className="sr-only">Score</span>
        <span aria-hidden="true" className="flex items-center gap-1.5">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="chip" data-won={i < score} />
          ))}
        </span>
        <span data-testid="score" className="w-4 text-right font-display text-2xl leading-none text-gold">
          {score}
        </span>
      </div>
    </div>
  );
}
