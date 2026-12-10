# Honglin Wei - Arcade

My personal site. It has the mini crossword from Project 1, the 2048 game from Project 2, two-player Battleship from
Project 3, and now live Liar's Dice for 3 to 6 players, a high-score page and a chat room.

Repo: https://github.com/grapefruit-leaf/honglinwei-arcade

## How the pieces fit

```
browser ──HTTP──▶ this SvelteKit server ──GraphQL──▶ honglinwei-arcade-api ──▶ MongoDB
   │                                                       ▲
   └────WebSocket────▶ honglinwei-arcade-realtime ──GraphQL + service secret
```

- **This app's server talks to the API only through GraphQL.** Every call it makes, from the session check in
  `hooks.server.ts` to the load functions, form actions, `/logout` and `/ticket`, goes to the API's `/graphql`
  endpoint. All the operations are in `src/lib/server/queries.ts`, and `src/lib/server/api.ts` sends them. The browser
  never calls the API: the session token stays in an `httpOnly` cookie on this server, which sends it to the API as a
  bearer token.
- **Live games and the chat come over a WebSocket** straight from the browser to
  [honglinwei-arcade-realtime](https://github.com/grapefruit-leaf/honglinwei-arcade-realtime). Before each connection
  the browser gets a ticket from `POST /ticket` (a `+server.ts` endpoint here, which gets it from the API) and sends it
  as its first message, so the socket knows who it belongs to. Logged-out visitors get a ticket that can only watch.
  `src/lib/realtime/connection.svelte.ts` does this, and reconnects by itself after a dropped connection.
- **One package of rules and types.** The frontend, the API and the realtime service install the same
  [`@honglinwei/arcade-core`](https://www.npmjs.com/package/@honglinwei/arcade-core) from npm. The browser uses its
  rules to check a bid before sending it (the server checks again) and its `ClientMessage`, `ServerMessage` and
  `RoomState` types for every socket message.

## Liar's Dice

- `/games/liars-dice` is the lobby: your games, games waiting for players, games in progress to watch, and finished
  games. **New game** creates one and opens its page.
- `/games/liars-dice/{id}` is the room. Share the link; logged-in visitors can join until the game starts, up to 6
  players. Everyone in the room sees who has joined and who is connected. Once at least 3 players are connected, any of
  them can start. After that, joining gets a 409 from the API and the page shows the game to watch instead.
- During a game you see your own dice and how many dice everyone else has. Bids and challenges go over the socket, and
  the room updates for everyone at once. A challenge reveals every die, and the dice that matched the bid get a thick
  frame. Finished games show every challenge.
- Spectators, logged in or not, see everything except dice that haven't been revealed.

The rules (ones are wild, bids name faces 2 to 6, each bid raises the last, no "spot on" call, 30 seconds to come back
after a dropped connection) are listed on the lobby page and in the realtime service's README.

`/high-score` lists the players with the most wins across both games. `/chat` is one room for everyone: logged-in users
can post, anyone can read, and every message is saved and shows who sent it.

Everything from Projects 1 to 3 looks and works as before, Battleship included (now over GraphQL). The nav has one new
link, **Liar’s Dice**, next to Battleship, so on phones the bottom nav has three rows. Liar's Dice is also the first
project on the home page, and its lobby links to the high scores and the chat. On those pages the header shows the
account links too, and logging in or out there brings you back to the same page.

## Accessibility

- Everything is playable with the keyboard: the bid form is a number field, a group of radio buttons for the face
  (arrow keys move between them) and buttons. When your turn starts, focus moves to "Your bid", so Tab goes straight to
  the form. Focus is always visible.
- Dice are drawn with pips, so they read without color, and each one has a text alternative ("5", "5, counted").
  Presence, whose turn it is and dice counts are written out, not just colored.
- The game status is a live region, so screen readers hear each bid, each challenge's result and when it's your turn.
  New chat messages are announced too.
- Colors keep at least 4.5:1 contrast, every page works at 320px wide with a full room of 6 players, and Lighthouse
  scores 100 for accessibility on every page I checked.

## Run locally

Needs Node 22.17 or later, and the API and the realtime service running (see their READMEs).

```sh
npm install        # also runs svelte-kit sync, which generates the route types
npm run dev        # http://localhost:5173
npm run check      # svelte-check: strict TypeScript in every .ts and .svelte file
npx tsc --noEmit   # plain tsc passes too (after `npx svelte-kit sync` if you skipped npm install)
```

## Deploying on Render

A **Web Service** from this repo (Node runtime):

| Setting | Value |
| --- | --- |
| Build command | `npm install && npm run build` |
| Start command | `npm start` |
| Environment | `API_URL`, `REALTIME_URL` and `ORIGIN`, below |

Leave `NODE_ENV` unset here: with `NODE_ENV=production`, `npm install` skips the dev dependencies, and the build needs
them. `engines` in `package.json` has an upper bound (`<25`) because Render resolves an open range to the newest Node
release.

## Environment variables

None are needed locally, and none are secrets. To point at other servers, set them in a `.env` file, which SvelteKit
loads during development.

| Name | Default | Used for |
| --- | --- | --- |
| `API_URL` | `http://localhost:3000` | Where this app's server finds the API. On Render, the API's public URL |
| `REALTIME_URL` | `ws://localhost:3001` | Where the browser opens its socket. On Render, the realtime service's URL with `wss://` |
| `ORIGIN` | None | Production only. The site's public URL, such as `https://honglinwei-arcade.onrender.com`, so form actions pass SvelteKit's CSRF check |
