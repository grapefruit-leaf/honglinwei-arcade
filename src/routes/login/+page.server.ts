import {fail, redirect} from '@sveltejs/kit';
import {api, startSession} from '#lib/server/api.js';
import {destination, readCredentials, redirectIfLoggedIn} from '#lib/server/auth.js';
import {LOGIN} from '#lib/server/queries.js';
import type {Actions, PageServerLoad} from './$types';

export const load: PageServerLoad = ({locals, url}) => {
    redirectIfLoggedIn(locals.user, url);
};

export const actions: Actions = {
    default: async ({cookies, request, url}) => {
        const credentials = readCredentials(await request.formData());
        if (!credentials.email || !credentials.password) {
            return fail(400, {email: credentials.email, error: 'Enter your email and password.'});
        }
        const result = await api<{ login: { token: string } }>(LOGIN, {variables: credentials});
        if (!result.ok) return fail(result.status, {email: credentials.email, error: result.error});
        startSession(cookies, result.data.login.token);
        redirect(303, destination(url));
    },
};
