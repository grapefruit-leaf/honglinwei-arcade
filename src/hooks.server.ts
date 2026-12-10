import type {Handle} from '@sveltejs/kit/hooks';
import {api, endSession, SESSION_COOKIE} from '#lib/server/api.js';
import {ME} from '#lib/server/queries.js';
import type {User} from '#lib/types/battleship.js';

export const handle: Handle = async ({event, resolve}) => {
    event.locals.token = event.cookies.get(SESSION_COOKIE) ?? null;
    event.locals.user = null;
    if (event.locals.token) {
        const result = await api<{ user: User }>(ME, {token: event.locals.token});
        if (result.ok) {
            event.locals.user = result.data.user;
        } else if (result.status === 401) {
            endSession(event.cookies);
            event.locals.token = null;
        }
    }
    return resolve(event);
};
