type ErrorStateProps = {
  onRetry: () => void;
  /** True while a request is running. */
  disabled?: boolean;
};

/** Shown when the questions could not be reached. Never shows codes or technical detail. */
export function ErrorState({ onRetry, disabled = false }: ErrorStateProps) {
  return (
    <section className="rise flex flex-col items-start gap-6 border-l-2 border-red py-2 pl-5">
      <p className="font-display text-2xl leading-snug sm:text-3xl">
        We lost contact with headquarters. Check your connection and try again.
      </p>
      <RetryButton onRetry={onRetry} disabled={disabled} />
    </section>
  );
}

export function RetryButton({ onRetry, disabled }: { onRetry: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      autoFocus
      disabled={disabled}
      onClick={onRetry}
      className="cursor-pointer bg-gold px-7 py-3.5 font-label text-sm font-semibold tracking-[0.2em] text-ink uppercase transition-colors duration-500 ease-confident hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ivory disabled:cursor-not-allowed disabled:opacity-50"
    >
      Try again
    </button>
  );
}
