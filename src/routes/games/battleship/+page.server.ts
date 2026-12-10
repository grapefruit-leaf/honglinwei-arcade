import {error, fail} from '@sveltejs/kit';
import {api} from '#lib/server/api.js';
import {createGame, joinGame} from '#lib/server/games.js';
import {BATTLESHIP_GAMES} from '#lib/server/queries.js';
import type {GameLists} from '#lib/types/battleship.js';
import type {Actions, PageServerLoad} from './$types';

export const load: PageServerLoad = async ({locals}) => {
    const result = await api<{ battleshipGames: GameLists }>(BATTLESHIP_GAMES, {token: locals.token});
    if (!result.ok) error(result.status, result.error);
    return result.data.battleshipGames;
};

export const actions: Actions = {
    create: ({locals}) => createGame(locals.token, 'human'),
    join: async ({locals, request}) => {
        const id = String((await request.formData()).get('id') ?? '');
        if (!id) return fail(400, {error: 'Pick a game to join.'});
        return joinGame(locals.token, id);
    },
};
