<script lang="ts">
    import {enhance, type SubmitFunction} from '$app/forms';
    import {resolve} from '$app/paths';
    import {page} from '$app/state';
    import {MAX_PLAYERS, MIN_PLAYERS, type Bid, type ClientMessage, type RoomState} from '@honglinwei/arcade-core';
    import BidForm from '#lib/components/liars-dice/BidForm.svelte';
    import Die from '#lib/components/liars-dice/Die.svelte';
    import PlayerList from '#lib/components/liars-dice/PlayerList.svelte';
    import Reveals from '#lib/components/liars-dice/Reveals.svelte';
    import Button from '#lib/components/ui/Button.svelte';
    import {Connection} from '#lib/realtime/connection.svelte.js';
    import {describeBid, describeReveal, roomFromGame} from '#lib/utils/liarsDice.js';
    import type {PageProps} from './$types';

    let {data, form}: PageProps = $props();

    let live = $state<RoomState | null>(null);
    let connection = $state<Connection | null>(null);
    let notice = $state<string | null>(null);
    let pending = $state(false);
    let joining = $state(false);

    const gameId = $derived(data.game.id);
    const overOnLoad = $derived(data.game.status === 'finished');

    const room = $derived(live ?? roomFromGame(data.game, data.user?.id));
    const names = $derived(room.players.map((player) => player.username));
    const me = $derived(room.seat === null ? undefined : room.players[room.seat]);
    const myTurn = $derived(room.status === 'playing' && room.turn === room.seat);
    const connectedCount = $derived(room.players.filter((player) => player.connected).length);
    const totalDice = $derived(room.players.reduce((sum, player) => sum + player.diceCount, 0));
    const loginHref = $derived(`${resolve('/login')}?redirectTo=${encodeURIComponent(page.url.pathname)}`);

    const status = $derived.by(() => {
        if (room.status === 'finished') {
            if (room.winner === null) return 'This game ended without a winner: the game server restarted during it.';
            if (room.winner === room.seat) return 'You won! You’re the last player holding dice.';
            return `${names[room.winner]} won, as the last player holding dice.`;
        }
        if (!live) return 'Connecting to the game…';
        if (room.status === 'waiting') {
            if (room.seat === null) return `Waiting for players: ${room.players.length} of ${MAX_PLAYERS} seats taken.`;
            if (connectedCount < MIN_PLAYERS) {
                const verb = connectedCount === 1 ? 'is' : 'are';
                return `Waiting for players: ${connectedCount} of the ${MIN_PLAYERS} needed ${verb} here. Share the link.`;
            }
            return `${connectedCount} players are here, so anyone in the game can start it.`;
        }

        const latest = room.reveals.at(-1);
        const result = !room.bid && latest ? `${describeReveal(latest, names)} ` : '';
        const lastBid = room.bid ? `${names[room.bid.bidder]} bid ${describeBid(room.bid)}. ` : '';
        const bidder = names[room.turn ?? 0];
        const news = `${result}${lastBid}`;
        if (myTurn) return `${news}Your turn: ${room.bid ? 'raise the bid or call liar.' : 'open with any bid.'}`;
        if (room.seat === null) return `${news}You’re watching. ${bidder} is bidding.`;
        if (me?.diceCount === 0) return `${news}You’re out of dice, so you’re watching now. ${bidder} is bidding.`;
        return `${news}${bidder} is bidding.`;
    });

    $effect(() => {
        if (overOnLoad) return;
        const socket = new Connection({type: 'join', payload: {gameId}}, (message) => {
            if (message.type === 'room') live = message.payload;
            if (message.type === 'error') notice = message.payload.message;
            pending = false;
        });
        connection = socket;
        return () => socket.close();
    });

    function act(message: ClientMessage) {
        notice = null;
        pending = true;
        connection?.send(message);
    }

    const join: SubmitFunction = () => {
        joining = true;
        return async ({update}) => {
            await update();
            joining = false;
            
            connection?.send({type: 'join', payload: {gameId}});
        };
    };
</script>

<svelte:head>
    <title>Liar’s Dice game #{gameId} | Honglin Wei</title>
    <meta content="A game of Liar’s Dice" name="description"/>
</svelte:head>

<section class="intro">
    <p class="back"><a class="standalone-link" href={resolve('/games/liars-dice')}>All games</a></p>
    <h1>Game #{gameId}</h1>
    <p aria-live="polite" class="status" class:over={room.status === 'finished'} role="status">{status}</p>

    {#if form?.error}
        <p class="error" role="alert">{form.error}</p>
    {/if}
    {#if notice}
        <p class="error" role="alert">{notice}</p>
    {/if}
    {#if live && !connection?.connected && room.status !== 'finished'}
        <p class="reconnecting" role="status">Connection lost. Reconnecting…</p>
    {/if}

    {#if room.status === 'waiting'}
        {#if room.seat !== null}
            <!-- The server checks that enough players are connected, and says so if not. -->
            <Button disabled={pending || !connection?.connected} onclick={() => act({type: 'start', payload: {}})}
                    primary>
                {pending ? 'Starting…' : 'Start game'}
            </Button>
            <p class="hint">Invite friends with this page’s link: <span class="link">{page.url.href}</span></p>
        {:else if data.user}
            <form action="?/join" method="POST" use:enhance={join}>
                <Button disabled={joining} primary type="submit">{joining ? 'Joining…' : 'Join this game'}</Button>
            </form>
        {:else}
            <p><a class="standalone-link" href={loginHref}>Log in to join this game</a></p>
        {/if}
    {:else if room.seat === null && room.status === 'playing'}
        <p class="hint">
            This game has already started, so you can watch but not join. Everyone’s dice stay hidden until a
            challenge reveals them.
        </p>
    {/if}
</section>

{#if room.status === 'playing' && me?.dice && me.dice.length > 0}
    <section>
        <h2>Your dice</h2>
        <ul class="my-dice">
            {#each me.dice as die, index (index)}
                <li><Die value={die}/></li>
            {/each}
        </ul>
    </section>
{/if}

{#if room.status === 'playing' && live}
    <section>
        {#if myTurn}
            <!-- Focus comes here when your turn starts, so a keyboard player can tab straight into the bid. -->
            <h2 {@attach (heading) => heading.focus()} tabindex="-1">Your bid</h2>
        {:else}
            <h2>The bid</h2>
        {/if}
        <p>
            {room.bid ? `${names[room.bid.bidder]} bid ${describeBid(room.bid)}.` : 'No bid yet this round.'}
            There are {totalDice} dice on the table.
        </p>
        {#if myTurn}
            <BidForm current={room.bid} onbid={(bid: Bid) => act({type: 'bid', payload: bid})}
                     onchallenge={() => act({type: 'challenge', payload: {}})} {totalDice}/>
        {/if}
    </section>
{/if}

<section>
    <h2>Players</h2>
    <PlayerList live={live !== null} {room}/>
    {#if live && room.spectators > 0}
        <p class="hint">{room.spectators} {room.spectators === 1 ? 'person is' : 'people are'} watching.</p>
    {/if}
</section>

<Reveals {names} reveals={room.reveals}/>

<style>
    .intro {
        margin-bottom: var(--space-xl);
    }

    .back {
        margin: 0;
    }

    .status {
        font-weight: 600;
    }

    .over {
        padding: var(--space-sm) var(--space-md);
        border-left: 4px solid var(--color-accent);
        background-color: var(--color-accent-light);
    }

    .reconnecting {
        padding: var(--space-sm) var(--space-md);
        border-left: 4px solid var(--color-hit);
        background-color: var(--color-hit-light);
    }

    .hint {
        margin-top: var(--space-sm);
        color: var(--color-gray);
        font-size: var(--font-size-sm);
    }

    .link {
        overflow-wrap: anywhere;
    }

    .my-dice {
        --die-size: 48px;
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-sm);
        padding: 0;
        list-style: none;
    }

    .my-dice li {
        margin: 0;
    }
</style>
