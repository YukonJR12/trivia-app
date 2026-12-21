"use client";

import dynamic from "next/dynamic";
import { useReducer } from "react";
import type { Film } from "@/data/films";
import { questions } from "@/data/questions";
import type { AnswerState } from "./AnswerButton";
import { GalleryBoundary } from "./GalleryBoundary";
import { IntroScreen } from "./IntroScreen";
import { QuestionCard } from "./QuestionCard";
import { ResultScreen } from "./ResultScreen";
import { ScoreBoard } from "./ScoreBoard";

type GameState = {
  /** For each question, the shuffled order of its option indexes. `null` until the mission is accepted. */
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

/** Where the right answer sits in a shuffled order. */
function correctPosition(questionIndex: number, order: number[]): number {
  const q = questions[questionIndex];
  return order.indexOf(q.options.indexOf(q.correct));
}

/**
 * A fresh shuffle for every question. The right answer never lands in the same
 * position twice in a row, including across "Play again".
 */
function shuffledOrders(previousPosition = -1): number[][] {
  let last = previousPosition;
  return questions.map((q, qi) => {
    const order = q.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    let pos = correctPosition(qi, order);
    if (pos === last) {
      const other = (pos + 1 + Math.floor(Math.random() * (order.length - 1))) % order.length;
      [order[pos], order[other]] = [order[other], order[pos]];
      pos = other;
    }
    last = pos;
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
  /** All films for the poster wall. */
  films: Film[];
};

export function TriviaGame({ films }: TriviaGameProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const question = questions[state.index];
  const total = questions.length;
  const started = state.orders !== null;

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

  const start = () => {
    const lastOrder = state.orders?.[total - 1];
    const previous = lastOrder ? correctPosition(total - 1, lastOrder) : -1;
    dispatch({ type: "start", orders: shuffledOrders(previous) });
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

      {!started || !order ? (
        <IntroScreen onAccept={start} />
      ) : (
        <main className="pointer-events-none relative z-10 flex flex-1 flex-col pt-[24svh] lg:w-1/2 lg:pt-0">
          <div className="pointer-events-auto flex flex-1 flex-col gap-4 px-5 pt-4 pb-6 sm:gap-6 sm:px-10 sm:pt-8 lg:justify-center lg:px-[6vw] lg:py-10">
            <h1 className="flex items-center gap-3 font-display text-lg text-gold italic sm:text-xl">
              <span aria-hidden="true" className="block h-2 w-2 rotate-45 bg-red" />
              Licence to Quiz
            </h1>

            <ScoreBoard
              score={state.score}
              questionNumber={state.finished ? total : state.index + 1}
              total={total}
            />

            {state.finished ? (
              <ResultScreen score={state.score} total={total} onPlayAgain={start} />
            ) : (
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
            )}
          </div>
        </main>
      )}
    </>
  );
}
