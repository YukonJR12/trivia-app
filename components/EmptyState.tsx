import { RetryButton } from "./ErrorState";

type EmptyStateProps = {
  onRetry: () => void;
  /** True while a request is running. */
  disabled?: boolean;
};

/** Shown when the service answered but sent no questions. */
export function EmptyState({ onRetry, disabled = false }: EmptyStateProps) {
  return (
    <section className="rise flex flex-col items-start gap-6 border-l-2 border-gold py-2 pl-5">
      <p className="font-display text-2xl leading-snug sm:text-3xl">
        No questions came back for this mission.
      </p>
      <RetryButton onRetry={onRetry} disabled={disabled} />
    </section>
  );
}
