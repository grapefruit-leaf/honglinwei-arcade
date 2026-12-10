import {BID_FACES, type Bid, type LiarsDiceGame, type Reveal, type RoomState} from '@honglinwei/arcade-core';
import {resolve} from '$app/paths';
import type {GameListItem} from '#lib/types/games.js';

const FACE_NAMES = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
const LOWEST_FACE = BID_FACES[0];
const HIGHEST_FACE = BID_FACES[BID_FACES.length - 1];

export function faceName(face: number, quantity = 2): string {
    if (quantity === 1) return FACE_NAMES[face];
    return face === 6 ? 'sixes' : `${FACE_NAMES[face]}s`;
}

export function describeBid({quantity, face}: Bid): string {
    return `${quantity} ${faceName(face, quantity)}`;
}

export function describeReveal(reveal: Reveal, names: readonly string[]): string {
    const bid = `${names[reveal.bidder]}’s ${describeBid(reveal.bid)}`;
    return `${names[reveal.challenger]} called liar on ${bid}. The table had ${reveal.count}, ones included, ` +
        `so ${names[reveal.loser]} lost a die.`;
}

function playerNames(game: LiarsDiceGame): string {
    return game.players.map((player) => player.username).join(', ');
}

function describeGame(game: LiarsDiceGame, userId: number | undefined): string {
    const playing = game.players.some((player) => player.id === userId);
    if (game.status === 'waiting') {
        const joined = `${game.players.length} joined`;
        return playing ? `Waiting for players, ${joined}` : `Open to join, ${joined}`;
    }
    if (game.status === 'playing') return playing ? 'In progress' : 'In progress, open to watch';
    if (game.winner === null) return 'Ended without a winner';
    if (!playing) return `${game.players[game.winner].username} won`;
    return game.players[game.winner].id === userId ? 'You won' : 'You lost';
}

export function listItem(game: LiarsDiceGame, userId: number | undefined): GameListItem {
    return {
        id: game.id,
        href: resolve('/games/liars-dice/[id]', {id: String(game.id)}),
        title: `Game #${game.id}: ${playerNames(game)}`,
        status: describeGame(game, userId),
    };
}

export function roomFromGame(game: LiarsDiceGame, userId: number | undefined): RoomState {
    const seat = game.players.findIndex((player) => player.id === userId);
    return {
        gameId: game.id,
        status: game.status,
        players: game.players.map((player) => ({...player, connected: false, diceCount: 0, dice: null})),
        seat: seat === -1 ? null : seat,
        turn: null,
        bid: null,
        reveals: game.reveals,
        winner: game.winner,
        spectators: 0,
    };
}

export function smallestRaise(bid: Bid | null): Bid {
    if (!bid) return {quantity: 1, face: LOWEST_FACE};
    if (bid.face < HIGHEST_FACE) return {quantity: bid.quantity, face: bid.face + 1};
    return {quantity: bid.quantity + 1, face: LOWEST_FACE};
}
