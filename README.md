# Honglin Wei - Arcade

My personal site. It has the mini crossword from Project 1, the 2048 game from Project 2 and a new two-player
Battleship game.

Repo: https://github.com/grapefruit-leaf/honglinwei-arcade

Battleship talks to [honglinwei-arcade-api](https://github.com/grapefruit-leaf/honglinwei-arcade-api). The browser
never calls the API: every request goes through this app’s server (load functions, form actions and the `/logout`
endpoint), which keeps the session token in an `httpOnly` cookie and sends it to the API as a bearer token.

## Run locally

Needs Node 22.17 or later, and the API running (see its README).

```sh
npm install
npm run dev
```

## Environment variables

Neither is needed locally. To point at a different API, set `API_URL` in a `.env` file, which SvelteKit loads during
development.

| Name | Default | Used for |
| --- | --- | --- |
| `API_URL` | `http://localhost:3000` | Where the SvelteKit server finds the API. On Render, set it to the API’s public URL |
| `ORIGIN` | None | Production only. The site’s public URL, such as `https://honglinwei-arcade.onrender.com`, so form actions pass SvelteKit’s CSRF check |
