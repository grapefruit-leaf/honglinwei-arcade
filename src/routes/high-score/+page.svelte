<script lang="ts">
    import {resolve} from '$app/paths';
    import type {PageProps} from './$types';

    let {data}: PageProps = $props();

    const ranked = $derived(
        data.highScores.map((score) => ({
            ...score,
            rank: data.highScores.findIndex((other) => other.wins === score.wins) + 1,
        })),
    );
</script>

<svelte:head>
    <title>High scores | Honglin Wei</title>
    <meta content="The players with the most Battleship and Liar’s Dice wins" name="description"/>
</svelte:head>

<section>
    <h1>High scores</h1>
    <p>
        The players who have won the most games of <a href={resolve('/games/battleship')}>Battleship</a> and
        <a href={resolve('/games/liars-dice')}>Liar’s Dice</a>. Wins against the computer count, but the computer’s
        don’t.
    </p>
</section>

<section>
    {#if ranked.length === 0}
        <p class="empty">Nobody has won a game yet.</p>
    {:else}
        <table>
            <caption class="visually-hidden">Top players by games won</caption>
            <thead>
            <tr>
                <th scope="col">Rank</th>
                <th scope="col">Player</th>
                <th class="number" scope="col">Games won</th>
            </tr>
            </thead>
            <tbody>
            {#each ranked as score (score.username)}
                <tr>
                    <td>{score.rank}</td>
                    <th scope="row">{score.username}</th>
                    <td class="number">{score.wins}</td>
                </tr>
            {/each}
            </tbody>
        </table>
    {/if}
</section>

<style>
    table {
        width: 100%;
        max-width: 480px;
        border-collapse: collapse;
    }

    th,
    td {
        padding: var(--space-sm);
        border-bottom: 1px solid var(--color-border);
        text-align: left;
    }

    thead th {
        border-bottom: 2px solid var(--color-black);
        color: var(--color-gray);
        font-size: var(--font-size-sm);
    }

    tbody th {
        font-weight: 600;
        overflow-wrap: anywhere;
    }

    .number {
        text-align: right;
    }
</style>
