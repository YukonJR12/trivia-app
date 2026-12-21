export type AnswerState = "idle" | "correct" | "wrong" | "disabled";

type AnswerButtonProps = {
  /** The answer text. */
  label: string;
  /** Card index shown in the corner, such as "A". */
  marker: string;
  state: AnswerState;
  /** Delay before the card is dealt, in milliseconds. */
  dealDelay?: number;
  onSelect: () => void;
};

// Edges are drawn as inset lines, so a card never changes size when its state changes.
const stateClasses: Record<AnswerState, string> = {
  idle: "bg-felt text-ivory shadow-[inset_0_0_0_1px_rgb(200_166_98/0.4)] hover:shadow-[inset_0_0_0_1px_#c8a662] hover:bg-[#19181a] cursor-pointer",
  correct: "bg-[#1b1710] text-ivory shadow-[inset_0_0_0_2px_#c8a662]",
  wrong: "bg-[#1d0f11] text-ivory shadow-[inset_0_0_0_2px_#8e1b22]",
  disabled: "bg-felt text-ivory/45 shadow-[inset_0_0_0_1px_rgb(243_235_221/0.12)]",
};

/** One answer, as a card dealt onto the table. */
export function AnswerButton({ label, marker, state, dealDelay = 0, onSelect }: AnswerButtonProps) {
  return (
    <button
      type="button"
      disabled={state !== "idle"}
      data-state={state}
      onClick={onSelect}
      style={{ animationDelay: `${dealDelay}ms` }}
      className={`deal flex min-h-13 w-full items-center gap-4 px-4 py-2.5 text-left font-label transition-[background-color,box-shadow] duration-500 ease-confident focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ivory sm:grid sm:min-h-28 sm:grid-cols-[1fr_auto] sm:grid-rows-[auto_1fr] sm:gap-x-3 sm:gap-y-2 sm:p-5 ${stateClasses[state]}`}
    >
      <span
        aria-hidden="true"
        className={`w-5 shrink-0 font-display text-xl leading-none italic sm:col-start-1 sm:row-start-1 sm:w-auto sm:text-2xl ${state === "disabled" ? "text-gold/45" : "text-gold"}`}
      >
        {marker}
      </span>
      <span className="flex-1 text-lg leading-snug font-medium sm:col-span-2 sm:row-start-2 sm:self-end sm:text-xl">
        {label}
      </span>
      {state === "correct" && (
        <span className="shrink-0 text-xs font-semibold tracking-[0.2em] text-gold uppercase sm:col-start-2 sm:row-start-1">
          Correct
        </span>
      )}
      {state === "wrong" && (
        <span className="shrink-0 bg-red px-2 py-1 text-xs font-semibold tracking-[0.2em] text-ivory uppercase sm:col-start-2 sm:row-start-1">
          Wrong
        </span>
      )}
    </button>
  );
}
