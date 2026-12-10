<script lang="ts">
    import {enhance, type SubmitFunction} from '$app/forms';
    import {resolve} from '$app/paths';
    import GameList from '#lib/components/games/GameList.svelte';
    import Button from '#lib/components/ui/Button.svelte';
    import type {Game} from '#lib/types/battleship.js';
    import {listItem} from '#lib/utils/battleship.js';
    import type {PageProps} from './$types';

    let {data, form}: PageProps = $props();

    const items = (games: Game[]) => games.map((game) => listItem(game, data.user?.id));

    let creating = $state(false);

    const create: SubmitFunction = () => {
        creating = true;
        return async ({update}) => {
            await update();
            creating = false;
        };
    };
</script>

<svelte:head>
    <title>Battleship | Honglin Wei</title>
    <meta content="Play Battleship against another player or the computer" name="description"/>
</svelte:head>

<section>
    <h1>Battleship</h1>
    <p>
        Take turns firing at your opponent’s 10 by 10 board. The first player to sink all five enemy ships wins. Ships
        are placed at random when a game starts.
    </p>
    {#if data.user}
        <form action="?/create" method="POST" use:enhance={create}>
            <Button disabled={creating} primary type="submit">{creating ? 'Creating game…' : 'New game'}</Button>
        </form>
    {:else}
        <p>
            <a href={resolve('/login')}>Log in</a> or <a href={resolve('/register')}>register</a> to play. Anyone can
            watch a game once it’s over.
        </p>
    {/if}
    {#if form?.error}
        <p class="error" role="alert">{form.error}</p>
    {/if}
</section>

{#if data.user}
    <section>
        <h2>Your games</h2>
        <GameList empty="You aren’t in any games yet. Start a new one or join one below." games={items(data.mine)}/>
    </section>
{/if}

<section>
    <h2>Waiting for a second player</h2>
    <GameList empty="No games are waiting right now." games={items(data.waiting)} joinable={Boolean(data.user)}/>
</section>

<section>
    <h2>Finished games</h2>
    <GameList empty="No finished games yet." games={items(data.finished)}/>
</section>
