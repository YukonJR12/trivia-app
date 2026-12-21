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
  /** Shown after a wrong answer. */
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
    <section aria-labelledby="question-text" className="flex flex-col gap-4 sm:gap-6">
      <h2
        id="question-text"
        className="fade font-display text-[1.6rem] leading-[1.15] font-medium text-balance sm:text-4xl lg:text-[2.4rem]"
      >
        {question}
      </h2>

      {/* The cards are dealt one after another, all down within a second. */}
      <ul className="grid gap-2 sm:grid-cols-2 sm:gap-3">
        {options.map((option, i) => (
          <li key={`${i}-${option.label}`}>
            <AnswerButton
              label={option.label}
              marker={markers[i] ?? ""}
              state={option.state}
              dealDelay={80 + i * 80}
              onSelect={() => onSelect(i)}
            />
          </li>
        ))}
      </ul>

      <div aria-live="polite" className="min-h-[4.5rem]">
        {result && (
          <div className="rise flex items-center justify-between gap-4 border-t border-gold/30 pt-4">
            <div>
              <p
                className={`font-display text-2xl leading-tight italic sm:text-3xl ${result === "correct" ? "text-gold" : "text-ivory"}`}
              >
                {result === "correct" ? "Mission accomplished" : "Cover blown"}
              </p>
              <p data-testid="feedback" className="mt-1 text-sm text-ivory/80 sm:text-base">
                {result === "correct" ? (
                  "Correct."
                ) : (
                  <>
                    Wrong. The answer was{" "}
                    <span className="whitespace-nowrap text-ivory">{correctAnswer}.</span>
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={onNext}
              className="shrink-0 cursor-pointer bg-gold px-4 py-3 text-xs font-semibold tracking-[0.18em] text-ink sm:text-sm sm:tracking-[0.2em] uppercase transition-colors duration-500 ease-confident hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ivory sm:px-7"
            >
              {isLast ? "Debrief" : "Next mission"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
