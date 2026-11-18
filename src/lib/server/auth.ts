import {redirect} from '@sveltejs/kit';

export function destination(url: URL): string {
    const target = url.searchParams.get('redirectTo') ?? '';
    return /^\/(?![/\\])/.test(target) ? target : '/games/battleship';
}

export function redirectIfLoggedIn(user: App.Locals['user'], url: URL): void {
    if (user) redirect(303, destination(url));
}

export function readCredentials(form: FormData): { email: string; password: string } {
    return {email: String(form.get('email') ?? '').trim(), password: String(form.get('password') ?? '')};
}
