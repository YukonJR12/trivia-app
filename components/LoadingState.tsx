type LoadingStateProps = {
  /** What the player reads while waiting. */
  message: string;
};

/** Shown while questions are on their way: a chip turning slowly on the table. */
export function LoadingState({ message }: LoadingStateProps) {
  return (
    <section aria-busy="true" className="fade flex flex-col items-start gap-6 py-6">
      <span aria-hidden="true" className="loading-chip" />
      <p className="font-display text-2xl leading-snug italic sm:text-3xl">{message}</p>
    </section>
  );
}
