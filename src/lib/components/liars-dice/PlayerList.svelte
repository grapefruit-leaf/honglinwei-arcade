<script lang="ts">
    import type {RoomState} from '@honglinwei/arcade-core';
    import Die from './Die.svelte';

    interface Props {
        room: RoomState;
        live: boolean;
    }

    let {room, live}: Props = $props();

    function noteFor(seat: number): string {
        const {diceCount} = room.players[seat];
        if (room.status === 'waiting' || (room.status === 'playing' && !live)) return '';
        if (seat === room.winner) return 'Winner';
        if (room.status === 'finished' || diceCount === 0) return 'Out';
        return `${diceCount} ${diceCount === 1 ? 'die' : 'dice'}${seat === room.turn ? ', bidding now' : ''}`;
    }
</script>

<ul class="players">
    {#each room.players as player, seat (player.id)}
        <li class:out={room.status === 'playing' && player.diceCount === 0} class:turn={seat === room.turn}>
            <div class="who">
                <span class="name">{player.username}{seat === room.seat ? ' (you)' : ''}</span>
                {#if live}
                    <span class="presence" class:offline={!player.connected}>
                        <span aria-hidden="true">{player.connected ? '●' : '○'}</span>
                        {player.connected ? 'Connected' : 'Disconnected'}
                    </span>
                {/if}
            </div>
            <div class="hand">
                {#if room.status === 'playing' && live}
                    <span class="dice">
                        {#each {length: player.diceCount}}
                            <Die decorative value={null}/>
                        {/each}
                    </span>
                {/if}
                <span class="note">{noteFor(seat)}</span>
            </div>
        </li>
    {/each}
</ul>

<style>
    .players {
        max-width: none;
        padding: 0;
        list-style: none;
    }

    li {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: var(--space-xs) var(--space-md);
        margin: 0;
        padding: var(--space-sm) var(--space-sm) var(--space-sm) var(--space-md);
        border-bottom: 1px solid var(--color-border);
        border-left: 4px solid transparent;
    }

    .turn {
        border-left-color: var(--color-accent);
        background-color: var(--color-accent-light);
    }

    .out .name {
        color: var(--color-gray);
        text-decoration: line-through;
    }

    .who,
    .hand {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-xs) var(--space-sm);
    }

    .name {
        font-weight: 600;
    }

    .presence,
    .note {
        color: var(--color-gray);
        font-size: var(--font-size-sm);
    }

    .offline {
        font-style: italic;
    }

    .dice {
        --die-size: 18px;
        display: flex;
        gap: 2px;
    }
</style>
