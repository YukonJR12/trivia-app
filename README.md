# Licence to Quiz

A one-page, five-question James Bond film quiz, styled as a private casino at midnight, beside a 3D wall of 25 original posters drawn in code. Unofficial fan project.

Next.js (App Router), TypeScript, Tailwind CSS, three.js with React Three Fiber and drei.

The site uses no external data, API keys or environment variables.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Structure

- `data/questions.ts`, `data/films.ts`: quiz questions and the 25 films
- `lib/posterArt.ts`: draws each poster (title, year, one symbol, a colour mood per decade)
- `components/TriviaGame.tsx`: owns all game state
- `components/IntroScreen.tsx`, `QuestionCard.tsx`, `AnswerButton.tsx`, `ScoreBoard.tsx`, `ResultScreen.tsx`: quiz screens
- `components/PosterGallery3D.tsx`, `PosterCard3D.tsx`: the 3D wall, loaded in the browser only
- `components/GalleryBoundary.tsx`: keeps the quiz working if WebGL fails
