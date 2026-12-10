import {fail, redirect} from '@sveltejs/kit';
import {api, startSession} from '#lib/server/api.js';
import {destination, readCredentials, redirectIfLoggedIn} from '#lib/server/auth.js';
import {LOGIN, SIGNUP} from '#lib/server/queries.js';
import type {User} from '#lib/types/battleship.js';
import type {Actions, PageServerLoad} from './$types';

const MIN_PASSWORD = 8;

export const load: PageServerLoad = ({locals, url}) => {
    redirectIfLoggedIn(locals.user, url);
};

export const actions: Actions = {
    default: async ({cookies, request, url}) => {
        const credentials = readCredentials(await request.formData());
        if (!credentials.email || credentials.password.length < MIN_PASSWORD) {
            return fail(400, {
                email: credentials.email,
                error: `Enter an email and a password of at least ${MIN_PASSWORD} characters.`,
            });
        }
        const signup = await api<{ user: User }>(SIGNUP, {variables: credentials});
        if (!signup.ok) return fail(signup.status, {email: credentials.email, error: signup.error});
        const login = await api<{ login: { token: string } }>(LOGIN, {variables: credentials});
        if (!login.ok) return fail(login.status, {email: credentials.email, error: login.error});
        startSession(cookies, login.data.login.token);
        redirect(303, destination(url));
    },
};
