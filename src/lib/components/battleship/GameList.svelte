<script lang="ts">
    import {enhance, type SubmitFunction} from '$app/forms';
    import {resolve} from '$app/paths';
    import Button from '#lib/components/ui/Button.svelte';
    import type {Game} from '#lib/types/battleship.js';
    import {describeGame, playerNames} from '#lib/utils/battleship.js';

    interface Props {
        games: Game[];
        empty: string;
        userId?: number;
        joinable?: boolean;
    }

    let {games, empty, userId, joinable = false}: Props = $props();

    let joining = $state<number | null>(null);

    function join(id: number): SubmitFunction {
        return () => {
            joining = id;
            return async ({update}) => {
                await update();
                joining = null;
            };
        };
    }
</script>

{#if games.length === 0}
    <p class="empty">{empty}</p>
{:else}
    <ul class="game-list">
        {#each games as game (game.id)}
            <li>
                <div>
                    <a class="standalone-link" href={resolve('/games/battleship/[id]', {id: String(game.id)})}>
                        Game #{game.id}: {playerNames(game)}
                    </a>
                    <span class="status">{describeGame(game, userId)}</span>
                </div>
                {#if joinable}
                    <form action="?/join" method="POST" use:enhance={join(game.id)}>
                        <input name="id" type="hidden" value={game.id}/>
                        <Button aria-label="Join game #{game.id}" disabled={joining !== null} type="submit">
                            {joining === game.id ? 'Joining…' : 'Join'}
                        </Button>
                    </form>
                {/if}
            </li>
        {/each}
    </ul>
{/if}

<style>
    .game-list {
        max-width: none;
        padding: 0;
        list-style: none;
    }

    li {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: var(--space-sm);
        padding: var(--space-sm) 0;
        border-bottom: 1px solid var(--color-border);
    }

    .standalone-link {
        padding: var(--space-xs) 0;
    }

    .status {
        display: block;
        color: var(--color-gray);
        font-size: var(--font-size-sm);
    }
</style>
