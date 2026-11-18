import {redirect} from '@sveltejs/kit';
import {api, endSession} from '#lib/server/api.js';
import type {RequestHandler} from './$types';

export const POST: RequestHandler = async ({cookies, locals}) => {
    if (locals.token) await api('/api/auth/logout', {method: 'POST', token: locals.token});
    endSession(cookies);
    redirect(303, '/games/battleship');
};
