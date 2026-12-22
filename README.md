# Licence to Quiz

A one-page trivia game styled as a private casino at midnight, beside a 3D wall of 25 original James Bond posters drawn in code. Unofficial fan project.

Next.js (App Router), TypeScript, Tailwind CSS, three.js with React Three Fiber and drei.

Questions come live from [Open Trivia DB](https://opentdb.com), asked by the browser at the start of each game. The player picks the category, difficulty and 5, 10 or 15 questions. No API keys or environment variables are needed; everything else is local.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Structure

- `lib/trivia.ts`: Open Trivia DB requests, session token, decoding and answer order
- `data/films.ts`: the 25 films for the poster wall
- `lib/posterArt.ts`: draws each poster (title, year, one symbol, a colour mood per decade)
- `components/TriviaGame.tsx`: owns all game state
- `components/IntroScreen.tsx`, `QuestionCard.tsx`, `AnswerButton.tsx`, `ScoreBoard.tsx`, `ResultScreen.tsx`: quiz screens
- `components/LoadingState.tsx`, `ErrorState.tsx`, `EmptyState.tsx`, `NotEnoughState.tsx`: screens while questions load or when they cannot
- `components/PosterGallery3D.tsx`, `PosterCard3D.tsx`: the 3D wall, loaded in the browser only
- `components/GalleryBoundary.tsx`: keeps the quiz working if WebGL fails
