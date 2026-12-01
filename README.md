# The Arcade

Shuran Zhao's small personal arcade, built with SvelteKit and Svelte 5. It includes:

- **2048** (`/2048`): keyboard, swipe, and on-screen controls, animated tiles, saved progress, and seeded games you can replay.
- **Mini crossword** (`/crossword`): the Project 1 word square, migrated to Svelte components.
- **Battleship** (`/games/battleship`, `/games/battleship/[id]`): two-player Battleship with accounts. You can also challenge an AI. The game state lives in [`arcade-api`](https://github.com/shurandaa/arcade-api).
- **Accounts** (`/login`, `/register`, and a log-out button in the header).
- **Home**, **About**, and **Contact** pages migrated from Project 1.

The 2048 and Battleship rules come from the separately published package [`@shurandaa/arcade-core`](https://www.npmjs.com/package/@shurandaa/arcade-core) ([repository](https://github.com/shurandaa/arcade-core)). This app handles rendering, input, animation, and saving.

## How Battleship data flows

```
browser ──form / load──▶ SvelteKit server ──fetch + Bearer token──▶ arcade-api (Hono) ──▶ MongoDB
```

- The browser never calls the API. Every request goes through a `+page.server.ts` load function or form action, which calls `src/lib/server/api.ts`.
- When you log in, the API returns a session token. SvelteKit stores it in an `httpOnly` cookie (`arcade_session`). `hooks.server.ts` reads that cookie, looks up the user with `GET /api/auth/me`, and sets `locals.user`. Only the user's id and display name are sent to the page.
- The API removes the opponent's unsunk ships before it responds, so they never reach SvelteKit or the browser.
- Each game page polls every 15 seconds while you wait for your opponent. It uses `invalidate('battleship:game')`, which reloads only the game data, not the whole page.
- The boards use `isValidShot` and `isGameComplete` from arcade-core. The server makes the real decisions with the same functions.

## Run locally

```sh
npm install
cp .env.example .env   # API_URL=http://localhost:3000
npm run dev        # http://localhost:5173 (start arcade-api first)
npm test           # unit tests for the game state
npm run check      # svelte-check / TypeScript
npm run build      # Node server in build/ (run with `node build`)
```

## Project layout

```
src/
  app.css                     design tokens (color, type, spacing, tile colors) and base styles
  routes/                     one folder per page; +layout.svelte holds the header and footer
  lib/
    components/
      layout/                 SiteHeader, SiteFooter, PageIntro
      home/ about/ contact/   page sections
      crossword/              CrosswordGrid, ClueList
      game2048/               Game2048, Board, Tile, ScorePanel, GameStatus, MobileControls, SeedForm
      battleship/             Board (keyboard grid), CellIcon, FleetStatus, GameList, Legend
      auth/                   AuthField, FormAlert
    battleship/               cell states, status text, and API response types
    server/                   API client, session cookie, form helpers (server-only)
    game/
      game2048.svelte.ts      shared game state ($state / $derived), built on arcade-core
      storage.ts              localStorage save and restore, with validation
      input.ts                arrow-key mapping and the swipe attachment
    data/                     site content: nav, games, profile, crossword clues
```

## Deployment

The site runs on Render as a Node web service (`@sveltejs/adapter-node`), and `render.yaml` describes it:

- **Build command:** `npm ci && npm run build`
- **Start command:** `node build`
- **Environment:** `API_URL` (the arcade-api URL) and `ORIGIN` (this site's own public URL, which form actions need for their CSRF check)

`.github/workflows/ci.yml` type-checks, tests, and builds each push. The site used to be published to GitHub Pages, but a static site can't run server code, so that workflow was removed.
