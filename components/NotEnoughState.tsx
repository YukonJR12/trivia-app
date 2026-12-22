export type MissionOption = {
  /** Says exactly what the button starts, e.g. "Play 15 easy questions". */
  label: string;
  onSelect: () => void;
};

type NotEnoughStateProps = {
  /** e.g. "Not enough hard questions in Science: Gadgets for a 15-question mission." */
  message: string;
  /** Other missions that look possible. Nothing starts until the player picks one. */
  options: MissionOption[];
  onChangeMission: () => void;
  /** True while a request is running. */
  disabled?: boolean;
};

/** Shown when the service has too few questions for the player's choices. */
export function NotEnoughState({ message, options, onChangeMission, disabled = false }: NotEnoughStateProps) {
  return (
    <section className="rise flex flex-col items-start gap-6 border-l-2 border-gold py-2 pl-5">
      <p className="font-display text-2xl leading-snug sm:text-3xl">{message}</p>

      {options.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="font-label text-xs tracking-[0.25em] text-gold uppercase">These look possible</p>
          <ul className="flex flex-wrap gap-3">
            {options.map((option, i) => (
              <li key={option.label}>
                <button
                  type="button"
                  data-suggestion
                  autoFocus={i === 0}
                  disabled={disabled}
                  onClick={option.onSelect}
                  className="cursor-pointer bg-gold px-6 py-3.5 font-label text-sm font-semibold tracking-[0.15em] text-ink uppercase transition-colors duration-500 ease-confident hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ivory disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        autoFocus={options.length === 0}
        disabled={disabled}
        onClick={onChangeMission}
        className="cursor-pointer border border-gold px-6 py-3.5 font-label text-sm font-semibold tracking-[0.15em] text-ivory uppercase transition-colors duration-500 ease-confident hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ivory disabled:cursor-not-allowed disabled:opacity-50"
      >
        Change mission
      </button>
    </section>
  );
}
