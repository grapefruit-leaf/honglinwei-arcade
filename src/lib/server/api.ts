import type {Cookies} from '@sveltejs/kit';
import {API_URL} from '$app/env/private';

export const SESSION_COOKIE = 'session';

const SESSION_MAX_AGE = 60 * 60 * 24 * 7;
const OFFLINE_MESSAGE = 'The game server isn’t responding. It may be waking up, so try again in a minute.';

export type ApiResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; error: string };

interface ApiOptions {
    variables?: Record<string, unknown>;
    token?: string | null;
}

interface GraphQLResponse<T> {
    data?: T | null;
    errors?: { message: string; extensions?: { status?: number } }[];
}

export async function api<T>(query: string, {variables, token}: ApiOptions = {}): Promise<ApiResult<T>> {
    const headers: Record<string, string> = {'Content-Type': 'application/json'};
    if (token) headers.Authorization = `Bearer ${token}`;
    try {
        const response = await fetch(new URL('/graphql', API_URL), {
            method: 'POST',
            headers,
            body: JSON.stringify({query, variables}),
        });
        const {data, errors} = (await response.json()) as GraphQLResponse<T>;
        if (data && !errors) return {ok: true, status: response.status, data};
        const error = errors?.[0];
        return {ok: false, status: error?.extensions?.status ?? 500, error: error?.message ?? 'Something went wrong'};
    } catch {
        return {ok: false, status: 503, error: OFFLINE_MESSAGE};
    }
}

export function startSession(cookies: Cookies, token: string): void {
    cookies.set(SESSION_COOKIE, token, {path: '/', httpOnly: true, sameSite: 'lax', maxAge: SESSION_MAX_AGE});
}

export function endSession(cookies: Cookies): void {
    cookies.delete(SESSION_COOKIE, {path: '/'});
}
