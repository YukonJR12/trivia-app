"use client";

import dynamic from "next/dynamic";
import { useEffect, useReducer, useRef, useState } from "react";
import type { Film } from "@/data/films";
import {
  AMOUNTS,
  DEFAULT_SETTINGS,
  DIFFICULTIES,
  FALLBACK_CATEGORIES,
  loadCategories,
  loadCounts,
  loadQuestions,
  wait,
  type GameSettings,
  type Question,
  type QuestionCounts,
} from "@/lib/trivia";
import type { AnswerState } from "./AnswerButton";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { GalleryBoundary } from "./GalleryBoundary";
import { IntroScreen } from "./IntroScreen";
import { LoadingState } from "./LoadingState";
import { NotEnoughState, type MissionOption } from "./NotEnoughState";
import { QuestionCard } from "./QuestionCard";
import { ResultScreen } from "./ResultScreen";
import { ScoreBoard } from "./ScoreBoard";

/** One status at a time, so two screens can never show together. */
type Status = "intro" | "loading" | "error" | "empty" | "short" | "playing" | "finished";

/** What was asked for when there were not enough questions, and the counts that guide the options. */
type Shortfall = { asked: GameSettings; counts: QuestionCounts | null };

type GameState = {
  status: Status;
  /** While loading: true when waiting to try again after "too many requests". */
  lineBusy: boolean;
  questions: Question[];
  index: number;
  /** Shown position of the picked answer. */
  selected: number | null;
  score: number;
  /** Set only while status is "short". */
  shortfall: Shortfall | null;
};

type GameAction =
  | { type: "load" }
  | { type: "lineBusy" }
  | { type: "loaded"; questions: Question[] }
  | { type: "error" }
  | { type: "empty" }
  | { type: "short"; shortfall: Shortfall }
  | { type: "answer"; option: number }
  | { type: "next" }
  | { type: "changeMission" };

const initialState: GameState = {
  status: "intro",
  lineBusy: false,
  questions: [],
  index: 0,
  selected: null,
  score: 0,
  shortfall: null,
};

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "load":
      // A new game from zero. Old questions are dropped at once, never shown behind the loading screen.
      return { ...initialState, status: "loading" };
    case "lineBusy":
      return state.status === "loading" ? { ...state, lineBusy: true } : state;
    case "loaded":
      return { ...initialState, status: "playing", questions: action.questions };
    case "error":
      return { ...initialState, status: "error" };
    case "empty":
      return { ...initialState, status: "empty" };
    case "short":
      return { ...initialState, status: "short", shortfall: action.shortfall };
    case "answer": {
      // Ignore everything after the first click on a question, so it can never score twice.
      if (state.status !== "playing" || state.selected !== null) return state;
      const question = state.questions[state.index];
      const isCorrect = question.options[action.option] === question.correct;
      return {
        ...state,
        selected: action.option,
        score: isCorrect ? state.score + 1 : state.score,
      };
    }
    case "changeMission":
      return initialState;
    case "next": {
      if (state.status !== "playing" || state.selected === null) return state;
      if (state.index + 1 >= state.questions.length) return { ...state, status: "finished" };
      return { ...state, index: state.index + 1, selected: null };
    }
  }
}

/** After "too many requests": wait this long, then try again by itself, up to this many times. */
const BUSY_RETRY_MS = 6000;
const BUSY_RETRIES = 3;

const MESSAGES = {
  loading: "Preparing your mission...",
  lineBusy: "The line is busy. Trying again in a few seconds...",
  error: "We lost contact with headquarters. Check your connection and try again.",
  empty: "No questions came back for this mission.",
};

const DIFFICULTY_WORDS = { easy: "easy", medium: "medium", hard: "hard" } as const;

/** "Not enough hard questions in Science: Gadgets for a 15-question mission." The hyphen never breaks. */
function shortfallMessage(asked: GameSettings, categoryName: string): string {
  return `Not enough ${DIFFICULTY_WORDS[asked.difficulty]} questions in ${categoryName} for a ${asked.amount}\u2011question mission.`;
}

/**
 * Other missions that look possible: the same length at another difficulty, or a shorter
 * game at the same difficulty. Counts are only a guide; without them, only shorter games are offered.
 */
function possibleMissions({ asked, counts }: Shortfall): GameSettings[] {
  const options: GameSettings[] = [];
  if (counts) {
    for (const difficulty of DIFFICULTIES) {
      if (difficulty !== asked.difficulty && counts[difficulty] >= asked.amount) {
        options.push({ ...asked, difficulty });
      }
    }
  }
  for (const amount of [...AMOUNTS].reverse()) {
    if (amount < asked.amount && (!counts || counts[asked.difficulty] >= amount)) {
      options.push({ ...asked, amount });
    }
  }
  return options;
}

// The 3D wall is loaded in the browser only, so the quiz never waits on it or breaks with it.
const PosterGallery3D = dynamic(() => import("./PosterGallery3D"), { ssr: false });

type TriviaGameProps = {
  /** All films for the poster wall. */
  films: Film[];
};

export function TriviaGame({ films }: TriviaGameProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const request = useRef<AbortController | null>(null);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  // The category list is fetched once per visit; the built-in copy shows until then.
  useEffect(() => {
    let alive = true;
    loadCategories().then((list) => alive && setCategories(list));
    return () => {
      alive = false;
    };
  }, []);

  // Stop any request or waiting retry when the player leaves the page.
  useEffect(() => {
    const stop = () => request.current?.abort();
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);

  const { status, questions } = state;
  const question = questions[state.index] ?? null;
  const total = questions.length || settings.amount;
  const started = status !== "intro";
  const answered = state.selected !== null;
  const requestRunning = status === "loading";

  // The wall only learns the film once the question is answered, so it can never give the answer away.
  const focusFilmId = status === "playing" && answered ? (question?.filmId ?? null) : null;

  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? "this category";
  const shortfallText =
    status === "short" && state.shortfall
      ? shortfallMessage(state.shortfall.asked, categoryName(state.shortfall.asked.category))
      : "";

  /** Read out by screen readers whenever the game moves between loading, error, empty and not enough. */
  const announcement =
    status === "loading"
      ? state.lineBusy
        ? MESSAGES.lineBusy
        : MESSAGES.loading
      : status === "error"
        ? MESSAGES.error
        : status === "empty"
          ? MESSAGES.empty
          : shortfallText;

  /**
   * Starts a game from zero with the chosen settings (Play again keeps them): one questions
   * request per press. It runs from the click itself, not from an effect, so React Strict Mode
   * cannot send it twice.
   */
  const start = async (chosen: GameSettings = settings) => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    dispatch({ type: "load" });
    try {
      for (let retry = 0; ; retry++) {
        const result = await loadQuestions(chosen, controller.signal);
        if (result.kind === "ok") {
          dispatch({ type: "loaded", questions: result.questions });
          return;
        }
        if (result.kind === "busy" && retry < BUSY_RETRIES) {
          // Too many requests is not an error yet: stay on loading and try again by itself.
          dispatch({ type: "lineBusy" });
          await wait(BUSY_RETRY_MS, controller.signal);
          continue;
        }
        if (result.kind === "short") {
          // Code 1 is the final word. The counts only guide which other missions to offer.
          const counts = await loadCounts(chosen.category);
          if (controller.signal.aborted) throw controller.signal.reason;
          dispatch({ type: "short", shortfall: { asked: chosen, counts } });
          return;
        }
        dispatch({ type: result.kind === "empty" ? "empty" : "error" });
        return;
      }
    } catch {
      // Cancelled because the player left. If the page is shown again, offer Try again.
      dispatch({ type: "error" });
    } finally {
      if (request.current === controller) request.current = null;
    }
  };

  /** A mission the player picked on the not-enough screen: it becomes their choice for Play again too. */
  const startInstead = (next: GameSettings) => {
    setSettings(next);
    start(next);
  };

  const missionOptions: MissionOption[] = state.shortfall
    ? possibleMissions(state.shortfall).map((next) => ({
        label: `Play ${next.amount} ${DIFFICULTY_WORDS[next.difficulty]} questions`,
        onSelect: () => startInstead(next),
      }))
    : [];

  const optionState = (optionIndex: number): AnswerState => {
    if (!question || !answered) return "idle";
    if (question.options[optionIndex] === question.correct) return "correct";
    if (optionIndex === state.selected) return "wrong";
    return "disabled";
  };

  return (
    <>
      {/*
        The wall has its own space and is never behind the quiz:
        the whole screen on the opening, then the right half on wide screens
        or a single row along the top on smaller ones.
      */}
      <div
        data-mode={started ? "quiz" : "intro"}
        className={`wall fixed z-0 ${
          started
            ? "inset-x-0 top-0 h-[24svh] [mask-image:linear-gradient(to_bottom,black_72%,transparent)] lg:[mask-image:none] lg:inset-y-0 lg:right-0 lg:left-1/2 lg:h-auto lg:border-l lg:border-gold/25"
            : "inset-0"
        }`}
      >
        <GalleryBoundary>
          <PosterGallery3D films={films} focusFilmId={focusFilmId} mode={started ? "quiz" : "intro"} />
        </GalleryBoundary>
      </div>

      {!started ? (
        <IntroScreen
          categories={categories}
          settings={settings}
          onChange={setSettings}
          onAccept={() => start()}
        />
      ) : (
        <main className="pointer-events-none relative z-10 flex flex-1 flex-col pt-[24svh] lg:w-1/2 lg:pt-0">
          <div className="pointer-events-auto flex flex-1 flex-col gap-4 px-5 pt-4 pb-6 sm:gap-6 sm:px-10 sm:pt-8 lg:justify-center lg:px-[6vw] lg:py-10">
            <p role="status" aria-live="polite" className="sr-only">
              {announcement}
            </p>

            <h1 className="flex items-center gap-3 font-display text-lg text-gold italic sm:text-xl">
              <span aria-hidden="true" className="block h-2 w-2 rotate-45 bg-red" />
              Licence to Quiz
            </h1>

            {status === "loading" && (
              <LoadingState message={state.lineBusy ? MESSAGES.lineBusy : MESSAGES.loading} />
            )}

            {status === "error" && <ErrorState onRetry={() => start()} disabled={requestRunning} />}

            {status === "empty" && <EmptyState onRetry={() => start()} disabled={requestRunning} />}

            {status === "short" && (
              <NotEnoughState
                message={shortfallText}
                options={missionOptions}
                onChangeMission={() => dispatch({ type: "changeMission" })}
                disabled={requestRunning}
              />
            )}

            {(status === "playing" || status === "finished") && question && (
              <ScoreBoard
                score={state.score}
                questionNumber={status === "finished" ? total : state.index + 1}
                total={total}
              />
            )}

            {status === "finished" && (
              <ResultScreen
                score={state.score}
                total={total}
                onPlayAgain={() => start()}
                onChangeMission={() => dispatch({ type: "changeMission" })}
              />
            )}

            {status === "playing" && question && (
              <QuestionCard
                key={question.id}
                question={question.text}
                category={question.category}
                difficulty={question.difficulty}
                options={question.options.map((label, i) => ({ label, state: optionState(i) }))}
                result={
                  answered
                    ? question.options[state.selected!] === question.correct
                      ? "correct"
                      : "wrong"
                    : null
                }
                correctAnswer={question.correct}
                isLast={state.index === total - 1}
                onSelect={(i) => dispatch({ type: "answer", option: i })}
                onNext={() => dispatch({ type: "next" })}
              />
            )}
          </div>
        </main>
      )}
    </>
  );
}
