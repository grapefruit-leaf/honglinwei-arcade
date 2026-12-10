import {error, fail} from '@sveltejs/kit';
import {api} from '#lib/server/api.js';
import {createLiarsDiceGame, joinLiarsDiceGame} from '#lib/server/games.js';
import {LIARS_DICE_GAMES} from '#lib/server/queries.js';
import type {LiarsDiceLists} from '#lib/types/liarsDice.js';
import type {Actions, PageServerLoad} from './$types';

export const load: PageServerLoad = async ({locals}) => {
    const result = await api<{ liarsDiceGames: LiarsDiceLists }>(LIARS_DICE_GAMES, {token: locals.token});
    if (!result.ok) error(result.status, result.error);
    return result.data.liarsDiceGames;
};

export const actions: Actions = {
    create: ({locals}) => createLiarsDiceGame(locals.token),
    join: async ({locals, request}) => {
        const id = String((await request.formData()).get('id') ?? '');
        if (!id) return fail(400, {error: 'Pick a game to join.'});
        return joinLiarsDiceGame(locals.token, id);
    },
};
