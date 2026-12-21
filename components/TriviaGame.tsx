"use client";

import dynamic from "next/dynamic";
import { useEffect, useReducer } from "react";
import type { FilmWithPoster } from "@/lib/tmdb";
import { GalleryBoundary } from "./GalleryBoundary";
import { questions } from "@/data/questions";
import type { AnswerState } from "./AnswerButton";
import { QuestionCard } from "./QuestionCard";
import { ResultScreen } from "./ResultScreen";
import { ScoreBoard } from "./ScoreBoard";

type GameState = {
  /** For each question, the shuffled order of its option indexes. `null` until the browser has shuffled. */
  orders: number[][] | null;
  index: number;
  /** Index into the current question's `options` of the picked answer. */
  selected: number | null;
  score: number;
  finished: boolean;
};

type GameAction =
  | { type: "start"; orders: number[][] }
  | { type: "answer"; option: number }
  | { type: "next" };

const initialState: GameState = {
  orders: null,
  index: 0,
  selected: null,
  score: 0,
  finished: false,
};

function shuffledOrders(): number[][] {
  return questions.map((q) => {
    const order = q.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  });
}

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "start":
      return { ...initialState, orders: action.orders };
    case "answer": {
      // Ignore everything after the first click on a question, so it can never score twice.
      if (!state.orders || state.finished || state.selected !== null) return state;
      const question = questions[state.index];
      const isCorrect = question.options[action.option] === question.correct;
      return {
        ...state,
        selected: action.option,
        score: isCorrect ? state.score + 1 : state.score,
      };
    }
    case "next": {
      if (state.selected === null) return state;
      if (state.index + 1 >= questions.length) return { ...state, finished: true };
      return { ...state, index: state.index + 1, selected: null };
    }
  }
}

// The 3D wall is loaded in the browser only, so the quiz never waits on it or breaks with it.
const PosterGallery3D = dynamic(() => import("./PosterGallery3D"), { ssr: false });

type TriviaGameProps = {
  /** All films for the wall, with poster URLs where the server found them. */
  films: FilmWithPoster[];
};

export function TriviaGame({ films }: TriviaGameProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const question = questions[state.index];
  const total = questions.length;

  // Shuffle after hydration: the server and first client render match (no answers shown yet).
  useEffect(() => {
    dispatch({ type: "start", orders: shuffledOrders() });
  }, []);

  // The wall only learns the film once the question is answered, so it can never give the answer away.
  const focusFilmId = !state.finished && state.selected !== null ? question.filmId : null;

  const order = state.orders?.[state.index] ?? null;
  const answered = state.selected !== null;

  const optionState = (optionIndex: number): AnswerState => {
    if (!answered) return "idle";
    if (question.options[optionIndex] === question.correct) return "correct";
    if (optionIndex === state.selected) return "wrong";
    return "disabled";
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="fixed inset-0 -z-20">
        <GalleryBoundary>
          <PosterGallery3D films={films} focusFilmId={focusFilmId} />
        </GalleryBoundary>
      </div>
      {/* Scrim: keeps the quiz text readable over the posters. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-linear-to-t from-black from-45% via-black/80 via-60% to-transparent to-75% lg:bg-linear-to-r lg:from-black lg:from-20% lg:via-black/75 lg:via-45% lg:to-transparent lg:to-70%"
      />
      <ScoreBoard
        score={state.score}
        questionNumber={state.finished ? total : state.index + 1}
        total={total}
      />

      {state.finished ? (
        <ResultScreen
          score={state.score}
          total={total}
          onPlayAgain={() => dispatch({ type: "start", orders: shuffledOrders() })}
        />
      ) : order ? (
        <QuestionCard
          key={question.id}
          question={question.text}
          options={order.map((optionIndex) => ({
            label: question.options[optionIndex],
            state: optionState(optionIndex),
          }))}
          result={
            answered
              ? question.options[state.selected!] === question.correct
                ? "correct"
                : "wrong"
              : null
          }
          correctAnswer={question.correct}
          isLast={state.index === total - 1}
          onSelect={(i) => dispatch({ type: "answer", option: order[i] })}
          onNext={() => dispatch({ type: "next" })}
        />
      ) : (
        <div aria-busy="true" className="flex flex-col gap-6">
          <h2 className="text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
            {question.text}
          </h2>
          <div className="flex flex-col gap-2.5">
            {question.options.map((_, i) => (
              <div key={i} className="min-h-13 rounded-sm border border-paper/10" />
            ))}
          </div>
          <div className="min-h-12" />
        </div>
      )}
    </div>
  );
}
