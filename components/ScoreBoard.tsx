type ScoreBoardProps = {
  score: number;
  /** 1-based number of the question on screen. */
  questionNumber: number;
  total: number;
};

export function ScoreBoard({ score, questionNumber, total }: ScoreBoardProps) {
  return (
    <dl className="flex items-baseline gap-6 font-mono text-xs tracking-widest uppercase">
      <div className="flex items-baseline gap-2">
        <dt className="text-paper/60">Question</dt>
        <dd data-testid="question-number" className="text-paper">
          {questionNumber}/{total}
        </dd>
      </div>
      <div className="flex items-baseline gap-2">
        <dt className="text-paper/60">Score</dt>
        <dd data-testid="score" className="text-base font-semibold text-gold">
          {score}
        </dd>
      </div>
    </dl>
  );
}
