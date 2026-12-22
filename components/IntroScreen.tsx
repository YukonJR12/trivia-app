import {
  AMOUNTS,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type GameSettings,
} from "@/lib/trivia";

type IntroScreenProps = {
  categories: Category[];
  settings: GameSettings;
  onChange: (settings: GameSettings) => void;
  onAccept: () => void;
};

const DIFFICULTY_LABELS: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

/** Spelled out for the line under the title. */
const AMOUNT_WORDS: Record<number, string> = { 5: "Five", 10: "Ten", 15: "Fifteen" };

type ChoiceGroupProps<T extends string | number> = {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** A row of joined buttons that behave as radio buttons, so arrow keys and screen readers work as usual. */
function ChoiceGroup<T extends string | number>({ legend, name, options, value, onChange }: ChoiceGroupProps<T>) {
  return (
    <fieldset className="flex flex-col">
      <legend className="mb-2 font-label text-xs tracking-[0.25em] text-gold uppercase">{legend}</legend>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="-ml-px flex h-12 items-center justify-center border border-gold/60 bg-ink font-label text-sm tracking-[0.1em] text-ivory uppercase transition-colors duration-500 ease-confident peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ivory hover:bg-[#19181a] peer-checked:hover:bg-gold">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The opening: title, the player's choices and one button. The game starts only when it is pressed. */
export function IntroScreen({ categories, settings, onChange, onAccept }: IntroScreenProps) {
  return (
    <section className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:px-6 sm:py-14">
      {/* Darkens the middle of the wall so the title and choices always read. */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_55%,rgb(10_10_11/0.96)_0%,rgb(10_10_11/0.9)_60%,rgb(10_10_11/0.35)_100%)] sm:bg-[radial-gradient(ellipse_70%_64%_at_50%_54%,rgb(10_10_11/0.95)_0%,rgb(10_10_11/0.88)_58%,rgb(10_10_11/0.2)_100%)]"
      />
      <div className="relative flex w-full max-w-2xl flex-col items-center">
        <p className="rise font-label text-xs tracking-[0.4em] text-gold uppercase sm:text-sm">
          The table is open
        </p>
        <h1
          className="rise mt-4 font-display text-[clamp(3.2rem,12vw,9rem)] leading-[0.92] font-medium sm:mt-6"
          style={{ animationDelay: "120ms" }}
        >
          Licence <span className="italic">to</span> Quiz
        </h1>
        <div
          aria-hidden="true"
          className="fade mt-6 flex items-center gap-3 sm:mt-8"
          style={{ animationDelay: "300ms" }}
        >
          <span className="block h-px w-16 bg-gold sm:w-28" />
          <span className="block h-2 w-2 rotate-45 bg-red" />
          <span className="block h-px w-16 bg-gold sm:w-28" />
        </div>
        <p
          className="rise mt-6 font-display text-xl text-ivory italic sm:mt-8 sm:text-2xl"
          style={{ animationDelay: "380ms" }}
        >
          {AMOUNT_WORDS[settings.amount] ?? settings.amount} questions. No second chances.
        </p>

        <form
          className="rise pointer-events-auto mt-7 grid w-full gap-4 text-left sm:mt-9 sm:grid-cols-[1.25fr_1fr] sm:gap-5"
          style={{ animationDelay: "460ms" }}
          onSubmit={(e) => {
            e.preventDefault();
            onAccept();
          }}
        >
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="font-label text-xs tracking-[0.25em] text-gold uppercase">Category</span>
            <select
              value={settings.category}
              onChange={(e) => onChange({ ...settings, category: Number(e.target.value) })}
              className="h-12 w-full cursor-pointer border border-gold/60 bg-ink px-3 font-label text-base text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <ChoiceGroup
            legend="Difficulty"
            name="difficulty"
            options={DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d] }))}
            value={settings.difficulty}
            onChange={(difficulty) => onChange({ ...settings, difficulty })}
          />

          <ChoiceGroup
            legend="Questions"
            name="amount"
            options={AMOUNTS.map((a) => ({ value: a, label: String(a) }))}
            value={settings.amount}
            onChange={(amount) => onChange({ ...settings, amount })}
          />

          <button
            type="submit"
            autoFocus
            className="mt-2 cursor-pointer justify-self-center bg-gold px-8 py-4 font-label text-sm font-semibold tracking-[0.25em] text-ink uppercase transition-colors duration-500 ease-confident hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory sm:col-span-2 sm:mt-3"
          >
            Accept the mission
          </button>
        </form>
      </div>
    </section>
  );
}
