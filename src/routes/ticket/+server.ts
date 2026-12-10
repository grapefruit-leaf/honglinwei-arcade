import {error, json} from '@sveltejs/kit';
import {api} from '#lib/server/api.js';
import {TICKET} from '#lib/server/queries.js';
import type {RequestHandler} from './$types';

export const POST: RequestHandler = async ({locals}) => {
    const result = await api<{ ticket: string }>(TICKET, {token: locals.token});
    if (!result.ok) error(result.status, result.error);
    return json({ticket: result.data.ticket});
};
