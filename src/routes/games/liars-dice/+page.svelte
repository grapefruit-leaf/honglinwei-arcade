<script lang="ts">
    import {enhance, type SubmitFunction} from '$app/forms';
    import {resolve} from '$app/paths';
    import {
        DICE_PER_PLAYER,
        MAX_PLAYERS,
        MIN_PLAYERS,
        RECONNECT_SECONDS,
        type LiarsDiceGame,
    } from '@honglinwei/arcade-core';
    import GameList from '#lib/components/games/GameList.svelte';
    import Button from '#lib/components/ui/Button.svelte';
    import {listItem} from '#lib/utils/liarsDice.js';
    import type {PageProps} from './$types';

    let {data, form}: PageProps = $props();

    const items = (games: LiarsDiceGame[]) => games.map((game) => listItem(game, data.user?.id));

    const backHere = `?redirectTo=${encodeURIComponent('/games/liars-dice')}`;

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
    <title>Liar’s Dice | Honglin Wei</title>
    <meta content="Play Liar’s Dice live with {MIN_PLAYERS} to {MAX_PLAYERS} players" name="description"/>
</svelte:head>

<section>
    <h1>Liar’s Dice</h1>
    <p>
        Everyone rolls {DICE_PER_PLAYER} dice in secret, then takes turns bidding on how many dice of a face are on the
        whole table. Call a bid a lie and every die is revealed: whoever was wrong loses a die. The last player holding
        dice wins. Games are live, for {MIN_PLAYERS} to {MAX_PLAYERS} players.
    </p>
    <p>
        See who has won the most games on the <a href={resolve('/high-score')}>high-score page</a>, or talk to other
        players in the <a href={resolve('/chat')}>chat</a>.
    </p>
    {#if data.user}
        <form action="?/create" method="POST" use:enhance={create}>
            <Button disabled={creating} primary type="submit">{creating ? 'Creating game…' : 'New game'}</Button>
        </form>
    {:else}
        <p>
            <a href="{resolve('/login')}{backHere}">Log in</a> or
            <a href="{resolve('/register')}{backHere}">register</a> to play. Anyone can watch a game, and nobody’s dice
            are shown until a challenge reveals them.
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
    <h2>Waiting for players</h2>
    <GameList empty="No games are waiting right now." games={items(data.waiting)} joinable={Boolean(data.user)}/>
</section>

<section>
    <h2>Games in progress</h2>
    <GameList empty="No one else is playing right now." games={items(data.playing)}/>
</section>

<section>
    <h2>Finished games</h2>
    <GameList empty="No finished games yet." games={items(data.finished)}/>
</section>

<section>
    <h2>Rules</h2>
    <ul>
        <li>A game starts once at least {MIN_PLAYERS} of its players are connected and one of them presses Start.
            Players who joined but aren’t connected then are left out.</li>
        <li>Each round, everyone rolls their dice again. You see your own dice and how many dice everyone else has.</li>
        <li>Ones are wild: they count as every face. So a bid names a quantity and a face from 2 to 6.</li>
        <li>Each bid must raise the last one: more dice of any face, or as many dice of a higher face.</li>
        <li>On your turn you can bid, or call liar on the last bid. If the table has at least that many matching dice,
            you lose a die. Otherwise the bidder does. There’s no “spot on” call.</li>
        <li>Whoever lost a die opens the next round. A player with no dice is out, and the last player holding dice
            wins.</li>
        <li>If you lose your connection, you have {RECONNECT_SECONDS} seconds to come back. After that you’re out,
            your dice leave the table, and the round starts over. Nobody waits forever.</li>
    </ul>
</section>
