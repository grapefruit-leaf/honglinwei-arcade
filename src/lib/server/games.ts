import {fail, redirect} from '@sveltejs/kit';
import type {Game} from '#lib/types/battleship.js';
import {api} from './api.js';

export async function createGame(token: string | null, opponent: 'human' | 'ai') {
    const result = await api<{ game: Game }>('/api/games', {method: 'POST', token, body: {opponent}});
    if (!result.ok) return fail(result.status, {error: result.error});
    redirect(303, `/games/battleship/${result.data.game.id}`);
}

export async function joinGame(token: string | null, id: string) {
    const result = await api<{ game: Game }>(`/api/games/${encodeURIComponent(id)}/players`, {method: 'POST', token});
    if (!result.ok) return fail(result.status, {error: result.error});
    redirect(303, `/games/battleship/${result.data.game.id}`);
}
