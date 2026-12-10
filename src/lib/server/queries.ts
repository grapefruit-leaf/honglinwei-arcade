export const ME = 'query { user: me { id email username } }';
export const SIGNUP = `mutation ($email: String!, $password: String!) {
    user: signup(email: $email, password: $password) { id email username }
}`;
export const LOGIN = `mutation ($email: String!, $password: String!) {
    login(email: $email, password: $password) { token }
}`;
export const LOGOUT = 'mutation { logout }';
export const TICKET = 'mutation { ticket }';

export const BATTLESHIP_GAMES = `query {
    battleshipGames { waiting { ...summary } mine { ...summary } finished { ...summary } }
}
fragment summary on BattleshipGame { id status turn winner players { id username } }`;
export const BATTLESHIP_GAME = `query ($id: ID!) {
    game: battleshipGame(id: $id) {
        id status turn winner players { id username board { ships { name cells { x y } } shots { x y hit } } }
    }
}`;
export const CREATE_BATTLESHIP_GAME = `mutation ($opponent: String) {
    game: createBattleshipGame(opponent: $opponent) { id }
}`;
export const JOIN_BATTLESHIP_GAME = 'mutation ($id: ID!) { game: joinBattleshipGame(id: $id) { id } }';
export const FIRE_SHOT = 'mutation ($id: ID!, $x: Int!, $y: Int!) { fireShot(id: $id, x: $x, y: $y) { shot { hit } } }';

export const LIARS_DICE_GAMES = `query {
    liarsDiceGames { waiting { ...summary } mine { ...summary } playing { ...summary } finished { ...summary } }
}
fragment summary on LiarsDiceGame { id status winner players { id username } }`;
export const LIARS_DICE_GAME = `query ($id: ID!) {
    game: liarsDiceGame(id: $id) {
        id status winner players { id username } reveals { bid { quantity face } bidder challenger count loser dice }
    }
}`;
export const CREATE_LIARS_DICE_GAME = 'mutation { game: createLiarsDiceGame { id } }';
export const JOIN_LIARS_DICE_GAME = 'mutation ($id: ID!) { game: joinLiarsDiceGame(id: $id) { id } }';

export const HIGH_SCORES = 'query { highScores { username wins } }';
