"use client";

import dynamic from "next/dynamic";
import { useEffect, useReducer, useRef } from "react";
import type { Film } from "@/data/films";
import { loadQuestions, type Question } from "@/lib/trivia";
import type { AnswerState } from "./AnswerButton";
import { GalleryBoundary } from "./GalleryBoundary";
import { IntroScreen } from "./IntroScreen";
import { LoadingState } from "./LoadingState";
import { QuestionCard } from "./QuestionCard";
import { ResultScreen } from "./ResultScreen";
import { ScoreBoard } from "./ScoreBoard";

/** One status at a time, so two screens can never show together. */
type Status = "intro" | "loading" | "failed" | "playing" | "finished";

type GameState = {
  status: Status;
  questions: Question[];
  index: number;
  /** Shown position of the picked answer. */
  selected: number | null;
  score: number;
};

type GameAction =
  | { type: "load" }
  | { type: "loaded"; questions: Question[] }
  | { type: "failed" }
  | { type: "answer"; option: number }
  | { type: "next" };

const initialState: GameState = {
  status: "intro",
  questions: [],
  index: 0,
  selected: null,
  score: 0,
};

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "load":
      // Old questions are dropped at once, never shown behind the next load.
      return { ...initialState, status: "loading" };
    case "loaded":
      return { ...initialState, status: "playing", questions: action.questions };
    case "failed":
      return { ...initialState, status: "failed" };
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
    case "next": {
      if (state.status !== "playing" || state.selected === null) return state;
      if (state.index + 1 >= state.questions.length) return { ...state, status: "finished" };
      return { ...state, index: state.index + 1, selected: null };
    }
  }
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

  // Stop any request still running when the player leaves the page.
  useEffect(() => () => request.current?.abort(), []);

  const { status, questions } = state;

  /** Read out by screen readers whenever the game moves between loading, error and empty. */
  const announcement =
    status === "loading"
      ? "Preparing your mission..."
      : status === "failed"
        ? "The questions could not be loaded."
        : "";
  const question = questions[state.index] ?? null;
  const total = questions.length || 5;
  const started = status !== "intro";
  const answered = state.selected !== null;

  // The wall only learns the film once the question is answered, so it can never give the answer away.
  const focusFilmId = status === "playing" && answered ? (question?.filmId ?? null) : null;

  /**
   * Starts a game: one questions request per press. It runs from the click itself,
   * not from an effect, so React Strict Mode cannot send it twice.
   */
  const start = async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    dispatch({ type: "load" });
    try {
      const result = await loadQuestions(controller.signal);
      if (result.kind === "ok") dispatch({ type: "loaded", questions: result.questions });
      else dispatch({ type: "failed" });
    } catch {
      // Cancelled because the page is closing: nothing to show.
    } finally {
      if (request.current === controller) request.current = null;
    }
  };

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
        <IntroScreen onAccept={start} />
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

            {status === "loading" && <LoadingState message="Preparing your mission..." />}

            {status === "failed" && (
              <p className="text-ivory/80">
                The questions could not be loaded.{" "}
                <button type="button" onClick={start} className="cursor-pointer text-gold underline">
                  Try again
                </button>
              </p>
            )}

            {(status === "playing" || status === "finished") && question && (
              <ScoreBoard
                score={state.score}
                questionNumber={status === "finished" ? total : state.index + 1}
                total={total}
              />
            )}

            {status === "finished" && (
              <ResultScreen score={state.score} total={total} onPlayAgain={start} />
            )}

            {status === "playing" && question && (
              <QuestionCard
                key={question.id}
                question={question.text}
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
