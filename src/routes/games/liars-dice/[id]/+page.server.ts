import type {LiarsDiceGame} from '@honglinwei/arcade-core';
import {error} from '@sveltejs/kit';
import {api} from '#lib/server/api.js';
import {joinLiarsDiceGame} from '#lib/server/games.js';
import {LIARS_DICE_GAME} from '#lib/server/queries.js';
import type {Actions, PageServerLoad} from './$types';

export const load: PageServerLoad = async ({locals, params}) => {
    const result = await api<{ game: LiarsDiceGame }>(LIARS_DICE_GAME, {
        token: locals.token,
        variables: {id: params.id},
    });
    if (!result.ok) error(result.status, result.error);
    return {game: result.data.game};
};

export const actions: Actions = {
    join: ({locals, params}) => joinLiarsDiceGame(locals.token, params.id),
};
