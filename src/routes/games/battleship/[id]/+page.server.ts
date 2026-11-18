import {error, fail} from '@sveltejs/kit';
import {api} from '#lib/server/api.js';
import {createGame, joinGame} from '#lib/server/games.js';
import type {Game} from '#lib/types/battleship.js';
import type {Actions, PageServerLoad} from './$types';

export const load: PageServerLoad = async ({depends, locals, params}) => {
    depends('battleship:game');
    const result = await api<{ game: Game }>(`/api/games/${encodeURIComponent(params.id)}`, {token: locals.token});
    if (!result.ok) error(result.status, result.error);
    return {game: result.data.game};
};

export const actions: Actions = {
    shoot: async ({locals, params, request}) => {
        const [x, y] = String((await request.formData()).get('cell') ?? '').split(',').map(Number);
        const result = await api(`/api/games/${encodeURIComponent(params.id)}/shots`, {
            method: 'POST',
            token: locals.token,
            body: {x, y},
        });
        if (!result.ok) return fail(result.status, {error: result.error});
    },
    join: ({locals, params}) => joinGame(locals.token, params.id),
    challengeAi: ({locals}) => createGame(locals.token, 'ai'),
};
