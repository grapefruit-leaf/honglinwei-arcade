import {fail, redirect} from '@sveltejs/kit';
import {api} from './api.js';
import {CREATE_BATTLESHIP_GAME, CREATE_LIARS_DICE_GAME, JOIN_BATTLESHIP_GAME, JOIN_LIARS_DICE_GAME} from './queries.js';

async function openGame(path: string, query: string, token: string | null, variables?: Record<string, unknown>) {
    const result = await api<{ game: { id: number } }>(query, {token, variables});
    if (!result.ok) return fail(result.status, {error: result.error});
    redirect(303, `${path}/${result.data.game.id}`);
}

export function createGame(token: string | null, opponent: 'human' | 'ai') {
    return openGame('/games/battleship', CREATE_BATTLESHIP_GAME, token, {opponent});
}

export function joinGame(token: string | null, id: string) {
    return openGame('/games/battleship', JOIN_BATTLESHIP_GAME, token, {id});
}

export function createLiarsDiceGame(token: string | null) {
    return openGame('/games/liars-dice', CREATE_LIARS_DICE_GAME, token);
}

export function joinLiarsDiceGame(token: string | null, id: string) {
    return openGame('/games/liars-dice', JOIN_LIARS_DICE_GAME, token, {id});
}
