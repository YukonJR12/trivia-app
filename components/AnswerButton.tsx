export type AnswerState = "idle" | "correct" | "wrong" | "disabled";

type AnswerButtonProps = {
  /** The answer text. */
  label: string;
  /** Short marker shown before the answer, such as "A". */
  marker: string;
  state: AnswerState;
  onSelect: () => void;
};

const stateClasses: Record<AnswerState, string> = {
  idle: "border-paper/20 bg-black/60 text-paper hover:border-gold hover:bg-paper/5 cursor-pointer",
  correct: "border-gold bg-[#1a1505]/90 text-paper",
  wrong: "border-paper/70 bg-black/60 text-paper/70",
  disabled: "border-paper/10 bg-black/60 text-paper/40",
};

export function AnswerButton({ label, marker, state, onSelect }: AnswerButtonProps) {
  return (
    <button
      type="button"
      disabled={state !== "idle"}
      data-state={state}
      onClick={onSelect}
      className={`flex min-h-13 w-full items-center gap-4 rounded-sm border px-4 py-3 text-left text-base font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${stateClasses[state]}`}
    >
      <span aria-hidden="true" className="w-4 shrink-0 font-mono text-xs text-paper/50">
        {marker}
      </span>
      <span className={`flex-1 ${state === "wrong" ? "line-through" : ""}`}>{label}</span>
      {state === "correct" && (
        <span className="shrink-0 text-xs font-semibold tracking-widest text-gold uppercase">
          <span aria-hidden="true">✓ </span>Correct
        </span>
      )}
      {state === "wrong" && (
        <span className="shrink-0 text-xs font-semibold tracking-widest text-paper uppercase">
          <span aria-hidden="true">✕ </span>Wrong
        </span>
      )}
    </button>
  );
}
