import {redirect} from '@sveltejs/kit';
import {api, endSession} from '#lib/server/api.js';
import {destination} from '#lib/server/auth.js';
import {LOGOUT} from '#lib/server/queries.js';
import type {RequestHandler} from './$types';

export const POST: RequestHandler = async ({cookies, locals, url}) => {
    if (locals.token) await api(LOGOUT, {token: locals.token});
    endSession(cookies);
    redirect(303, destination(url));
};
