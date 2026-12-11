# Honglin Wei - Arcade

My personal site (SvelteKit + TypeScript): the crossword (Project 1), 2048 (Project 2), Battleship (Project 3), and for Project 4, live Liar's Dice for 3 to 6 players, a high-score page and a chat room.

## How it works

```
browser ──HTTP──▶ this SvelteKit server ──GraphQL──▶ honglinwei-arcade-api ──▶ MongoDB
   │                                                       ▲
   └────WebSocket────▶ honglinwei-arcade-realtime ──GraphQL + service secret
```

- The SvelteKit server only calls the API through GraphQL (`src/lib/server/queries.ts`). The browser never calls the API, and the session token stays in an `httpOnly` cookie.
- Live games and chat use a WebSocket to the realtime service. When the socket opens, the browser gets a ticket from `POST /ticket` and sends it first (`src/lib/realtime/connection.svelte.ts`). It reconnects by itself.
- Game rules and socket message types come from `@honglinwei/arcade-core`, the same package the API and realtime service use.

## Pages

- `/games/liars-dice`: the lobby. Create or join a game.
- `/games/liars-dice/{id}`: the room. Share the link. Logged-in users can join until the game starts (up to 6). Any player can start once 3 are connected. After that, joining returns 409 and you can watch. Spectators, logged in or not, never see hidden dice.
- `/high-score`: the top 10 players by wins.
- `/chat`: one room for everyone. Anyone can read, and logged-in users can post. Messages are saved.

The full rules are on the lobby page and in the realtime README.

## Accessibility

- Keyboard playable with visible focus. Focus moves to the bid form on your turn.
- Dice use pips and text labels. Presence and turns are written out, not shown by color alone.
- Game status and chat are live regions for screen readers.
- 4.5:1 contrast, works at 320px with 6 players, and Lighthouse accessibility scored 100 on the pages I checked.

## Run locally

You need Node 22.17+, with the API and realtime service running.

```sh
npm install
npm run dev        # http://localhost:5173
npm run check      # svelte-check
npx tsc --noEmit
```

You don't need a `.env` if the other services use their default ports. Otherwise, create one:

```sh
API_URL=http://localhost:3000
REALTIME_URL=ws://localhost:3001
```

| Variable | Default | |
| --- | --- | --- |
| `API_URL` | `http://localhost:3000` | The API's URL. |
| `REALTIME_URL` | `ws://localhost:3001` | The realtime service's URL (`wss://` on Render). |
| `ORIGIN` | | Production only. The site's public URL, needed for SvelteKit's CSRF check on forms. |

None of these are secrets. `.env` is only read in development.

**Render:** Web Service. Build `npm install && npm run build`, start `npm start`, and set `API_URL`, `REALTIME_URL` and `ORIGIN`. Don't set `NODE_ENV=production`, because the build needs the dev dependencies.