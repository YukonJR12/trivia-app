type ScoreBoardProps = {
  score: number;
  /** 1-based number of the question on screen. */
  questionNumber: number;
  total: number;
};

/** Up to this many chips sit beside the mission line; more get their own row of smaller chips. */
const INLINE_CHIPS = 5;

/** "Mission 1 of 5" and a row of chips that turn gold for each right answer. */
export function ScoreBoard({ score, questionNumber, total }: ScoreBoardProps) {
  const inline = total <= INLINE_CHIPS;
  const chips = (
    <span
      aria-hidden="true"
      className={inline ? "flex items-center gap-1.5" : "flex flex-wrap items-center gap-1 sm:gap-1.5"}
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={inline ? "chip" : "chip chip-sm"} data-won={i < score} />
      ))}
    </span>
  );

  return (
    <div className="flex flex-col gap-2.5 border-y border-gold/30 py-3 font-label">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs tracking-[0.25em] text-ivory/80 uppercase sm:text-sm">
          Mission <span data-testid="question-number">{questionNumber}</span> of {total}
        </p>
        <div className="flex items-center gap-3">
          <span className="sr-only">Score</span>
          {inline && chips}
          <span
            data-testid="score"
            className="min-w-4 text-right font-display text-2xl leading-none text-gold tabular-nums"
          >
            {score}
          </span>
        </div>
      </div>
      {!inline && chips}
    </div>
  );
}
