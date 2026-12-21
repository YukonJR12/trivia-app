# Bond Trivia

A one-page, five-question James Bond film quiz in front of a slowly turning 3D wall of all 25 Eon film posters.

Next.js (App Router), TypeScript, Tailwind CSS, three.js with React Three Fiber and drei.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Posters (optional)

The site works without any setup: each film shows a designed title panel.

To show real posters, add a TMDB "API Read Access Token" as `TMDB_READ_TOKEN`:

- Locally: create `.env.local` in this folder with `TMDB_READ_TOKEN=...` and restart the dev server. `.env.local` is gitignored.
- On Vercel: Project → Settings → Environment Variables → add `TMDB_READ_TOKEN`, then redeploy.

The token is only read on the server (`lib/tmdb.ts`). The browser only ever receives public image URLs.

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Structure

- `data/questions.ts`, `data/films.ts`: quiz questions and the 25 films
- `components/TriviaGame.tsx`: owns all game state
- `components/QuestionCard.tsx`, `AnswerButton.tsx`, `ScoreBoard.tsx`, `ResultScreen.tsx`: quiz UI
- `components/PosterGallery3D.tsx`, `PosterCard3D.tsx`: the 3D wall, loaded in the browser only
- `components/GalleryBoundary.tsx`: keeps the quiz working if WebGL fails
