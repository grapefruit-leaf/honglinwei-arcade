<script lang="ts">
    import {resolve} from '$app/paths';
    import {page} from '$app/state';

    const TITLES: Record<number, string> = {
        401: 'Log in first',
        403: 'Not your game',
        404: 'Not found',
    };

    const title = $derived(TITLES[page.status] ?? 'Something went wrong');
    const loginHref = $derived(`${resolve('/login')}?redirectTo=${encodeURIComponent(page.url.pathname)}`);
</script>

<svelte:head>
    <title>{title} | Honglin Wei</title>
</svelte:head>

<section>
    <h1>{title}</h1>
    <p>{page.error?.message}</p>
    {#if page.status === 401}
        <p><a class="standalone-link" href={loginHref}>Log in</a></p>
    {/if}
    <p><a class="standalone-link" href={resolve('/games/battleship')}>Back to Battleship</a></p>
</section>
