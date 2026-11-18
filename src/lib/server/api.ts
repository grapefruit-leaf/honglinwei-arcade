import type {Cookies} from '@sveltejs/kit';
import {API_URL} from '$app/env/private';

export const SESSION_COOKIE = 'session';

const SESSION_MAX_AGE = 60 * 60 * 24 * 7;
const OFFLINE_MESSAGE = 'The game server isn’t responding. It may be waking up, so try again in a minute.';

export type ApiResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; error: string };

interface ApiOptions {
    method?: string;
    body?: unknown;
    token?: string | null;
}

export async function api<T>(path: string, {method = 'GET', body, token}: ApiOptions = {}): Promise<ApiResult<T>> {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    try {
        const response = await fetch(new URL(path, API_URL), {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
        const data = await response.json();
        if (response.ok) return {ok: true, status: response.status, data: data as T};
        return {ok: false, status: response.status, error: data.error ?? 'Something went wrong'};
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
