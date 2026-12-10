import {error} from '@sveltejs/kit';
import {api} from '#lib/server/api.js';
import {HIGH_SCORES} from '#lib/server/queries.js';
import type {PageServerLoad} from './$types';

export const load: PageServerLoad = async () => {
    const result = await api<{ highScores: { username: string; wins: number }[] }>(HIGH_SCORES);
    if (!result.ok) error(result.status, result.error);
    return {highScores: result.data.highScores};
};
