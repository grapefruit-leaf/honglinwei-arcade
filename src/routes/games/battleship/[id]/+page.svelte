<script lang="ts">
    import {enhance, type SubmitFunction} from '$app/forms';
    import {invalidate} from '$app/navigation';
    import {resolve} from '$app/paths';
    import {isGameComplete, isValidShot} from '@honglinwei/arcade-core';
    import BattleBoard from '#lib/components/battleship/BattleBoard.svelte';
    import Legend from '#lib/components/battleship/Legend.svelte';
    import Button from '#lib/components/ui/Button.svelte';
    import {describeLastShot, playerNames, seatOf} from '#lib/utils/battleship.js';
    import type {PageProps} from './$types';

    const POLL_MS = 15000;

    let {data, form}: PageProps = $props();

    let target = $state<{ x: number; y: number } | null>(null);
    let pending = $state<string | null>(null);

    const game = $derived(data.game);
    const seat = $derived(seatOf(game, data.user?.id));
    const me = $derived(seat === -1 ? undefined : game.players[seat]);
    const opponent = $derived(seat === -1 ? undefined : game.players[1 - seat]);
    const myTurn = $derived(game.status === 'playing' && game.turn === seat);
    const waiting = $derived(seat !== -1 && (game.status === 'waiting' || (game.status === 'playing' && !myTurn)));
    const won = $derived(opponent?.board ? isGameComplete(opponent.board) : false);
    const lost = $derived(me?.board ? isGameComplete(me.board) : false);

    const status = $derived.by(() => {
        if (game.status === 'finished') {
            if (won) return `You won! You sank ${opponent?.username}’s whole fleet.`;
            if (lost) return `You lost. ${opponent?.username} sank your whole fleet.`;
            return `${game.players[game.winner ?? 0].username} won. This game is over.`;
        }
        if (game.status === 'waiting') {
            if (seat === -1) return `${game.players[0].username} is waiting for an opponent.`;
            return 'Waiting for a second player to join. Share this page’s link, or challenge the computer.';
        }
        if (myTurn) return 'Your turn. Pick a square on the enemy board.';
        return `${opponent?.username} is taking their turn. This page checks for their move every 15 seconds.`;
    });

    $effect(() => {
        if (!waiting) return;
        const timer = setInterval(() => invalidate('battleship:game'), POLL_MS);
        return () => clearInterval(timer);
    });

    const fire: SubmitFunction = ({formData, cancel}) => {
        const [x, y] = String(formData.get('cell')).split(',').map(Number);
        if (!myTurn || target || !opponent?.board || !isValidShot(opponent.board, x, y)) return cancel();
        target = {x, y};
        return async ({update}) => {
            await update();
            target = null;
        };
    };

    function submitting(action: string): SubmitFunction {
        return () => {
            pending = action;
            return async ({update}) => {
                await update();
                pending = null;
            };
        };
    }
</script>

<svelte:head>
    <title>Battleship game #{game.id} | Honglin Wei</title>
    <meta content="A game of Battleship" name="description"/>
</svelte:head>

<section class="intro">
    <p class="back"><a class="standalone-link" href={resolve('/games/battleship')}>All games</a></p>
    <h1>Game #{game.id}</h1>
    <p class="players">{playerNames(game)}</p>
    <p aria-live="polite" class="status" class:over={game.status === 'finished'} role="status">{status}</p>

    {#if form?.error}
        <p class="error" role="alert">{form.error}</p>
    {/if}

    {#if game.status === 'waiting' && seat === 0}
        <form action="?/challengeAi" method="POST" use:enhance={submitting('challengeAi')}>
            <Button disabled={pending !== null} type="submit">
                {pending === 'challengeAi' ? 'Starting…' : 'Challenge AI'}
            </Button>
        </form>
    {:else if game.status === 'waiting' && data.user}
        <form action="?/join" method="POST" use:enhance={submitting('join')}>
            <Button disabled={pending !== null} primary type="submit">
                {pending === 'join' ? 'Joining…' : 'Join this game'}
            </Button>
        </form>
    {/if}
</section>

{#if me?.board}
    <div class="boards">
        <section class="board-section">
            <h2>Enemy waters</h2>
            {#if opponent?.board}
                <p class="hint">Your shots at {opponent.username}’s fleet. Use the arrow keys and Enter, or tap a
                    square.</p>
                <form action="?/shoot" method="POST" use:enhance={fire}>
                    <BattleBoard board={opponent.board} caption="Enemy waters: your shots at {opponent.username}"
                                 ready={myTurn && !target} {target} targetable={game.status === 'playing'}/>
                </form>
                <p aria-live="polite" class="last-shot">
                    Your last shot: {describeLastShot(opponent.board) ?? 'none yet'}
                </p>
            {:else}
                <p class="empty">The enemy board appears once a second player joins.</p>
            {/if}
        </section>

        <section class="board-section">
            <h2>Your fleet</h2>
            <p class="hint">Your ships and where {opponent?.username ?? 'your opponent'} has fired.</p>
            <BattleBoard board={me.board} caption="Your fleet"/>
            {#if opponent}
                <p aria-live="polite" class="last-shot">
                    Their last shot: {describeLastShot(me.board) ?? 'none yet'}
                </p>
            {/if}
        </section>
    </div>
{:else if game.players.some((player) => player.board)}
    <div class="boards">
        {#each game.players as player, index (index)}
            {#if player.board}
                <section class="board-section">
                    <h2>{player.username}’s fleet</h2>
                    <BattleBoard board={player.board} caption="{player.username}’s fleet"/>
                </section>
            {/if}
        {/each}
    </div>
{/if}

<Legend/>

<style>
    .intro {
        margin-bottom: var(--space-xl);
    }

    .back {
        margin: 0;
    }

    .players {
        margin-bottom: var(--space-sm);
        color: var(--color-gray);
    }

    .status {
        font-weight: 600;
    }

    .over {
        padding: var(--space-sm) var(--space-md);
        border-left: 4px solid var(--color-accent);
        background-color: var(--color-accent-light);
    }

    .boards {
        display: flex;
        flex-direction: column;
        gap: var(--space-xl);
        margin-bottom: var(--space-xl);
    }

    .board-section {
        flex: 1;
        margin-bottom: 0;
    }

    .hint,
    .last-shot {
        color: var(--color-gray);
        font-size: var(--font-size-sm);
    }

    .last-shot {
        margin-top: var(--space-sm);
    }

    @media (min-width: 768px) {
        .boards {
            flex-direction: row;
        }
    }
</style>
