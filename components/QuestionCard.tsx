import { AnswerButton, type AnswerState } from "./AnswerButton";

export type QuestionOption = {
  label: string;
  state: AnswerState;
};

type QuestionCardProps = {
  question: string;
  options: QuestionOption[];
  /** `null` until the question has been answered. */
  result: "correct" | "wrong" | null;
  /** Shown in the feedback line after a wrong answer. */
  correctAnswer: string;
  isLast: boolean;
  onSelect: (optionIndex: number) => void;
  onNext: () => void;
};

const markers = ["A", "B", "C", "D"];

export function QuestionCard({
  question,
  options,
  result,
  correctAnswer,
  isLast,
  onSelect,
  onNext,
}: QuestionCardProps) {
  return (
    <section aria-labelledby="question-text" className="flex flex-col gap-6">
      <h2
        id="question-text"
        className="text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl"
      >
        {question}
      </h2>

      <ul className="flex flex-col gap-2.5">
        {options.map((option, i) => (
          <li key={option.label}>
            <AnswerButton
              label={option.label}
              marker={markers[i] ?? ""}
              state={option.state}
              onSelect={() => onSelect(i)}
            />
          </li>
        ))}
      </ul>

      <div aria-live="polite" className="flex min-h-12 items-center justify-between gap-4">
        {result && (
          <>
            <p data-testid="feedback" className="flex flex-col text-lg leading-tight font-semibold">
              {result === "correct" ? (
                <span className="text-gold">Correct</span>
              ) : (
                <>
                  <span>Wrong</span>
                  <span className="mt-1 text-sm font-normal text-paper/70">
                    The answer is {correctAnswer}.
                  </span>
                </>
              )}
            </p>
            <button
              type="button"
              autoFocus
              onClick={onNext}
              className="shrink-0 cursor-pointer rounded-sm bg-gold px-6 py-3 text-sm font-semibold tracking-widest text-ink uppercase transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              {isLast ? "See result" : "Next"}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
