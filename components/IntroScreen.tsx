type IntroScreenProps = {
  onAccept: () => void;
};

/** The opening: title, one line, one button. The game starts only when it is pressed. */
export function IntroScreen({ onAccept }: IntroScreenProps) {
  return (
    <section className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {/* Darkens the middle of the wall so the title always reads. */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[radial-gradient(ellipse_68%_50%_at_50%_50%,rgb(10_10_11/0.95)_0%,rgb(10_10_11/0.87)_55%,rgb(10_10_11/0.18)_100%)]"
      />
      <div className="relative flex flex-col items-center">
        <p className="rise font-label text-xs tracking-[0.4em] text-gold uppercase sm:text-sm">
          The table is open
        </p>
        <h1
          className="rise mt-6 font-display text-[clamp(3.4rem,13vw,10rem)] leading-[0.92] font-medium"
          style={{ animationDelay: "120ms" }}
        >
          Licence <span className="italic">to</span> Quiz
        </h1>
        <div
          aria-hidden="true"
          className="fade mt-8 flex items-center gap-3"
          style={{ animationDelay: "300ms" }}
        >
          <span className="block h-px w-16 bg-gold sm:w-28" />
          <span className="block h-2 w-2 rotate-45 bg-red" />
          <span className="block h-px w-16 bg-gold sm:w-28" />
        </div>
        <p
          className="rise mt-8 font-display text-xl text-ivory italic sm:text-2xl"
          style={{ animationDelay: "380ms" }}
        >
          Five questions. No second chances.
        </p>
        <button
          type="button"
          autoFocus
          onClick={onAccept}
          style={{ animationDelay: "520ms" }}
          className="rise pointer-events-auto mt-10 cursor-pointer bg-gold px-8 py-4 font-label text-sm font-semibold tracking-[0.25em] text-ink uppercase transition-colors duration-500 ease-confident hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory"
        >
          Accept the mission
        </button>
      </div>
    </section>
  );
}
