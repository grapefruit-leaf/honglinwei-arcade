<script lang="ts">
    interface Props {
        value: number | null;
        counted?: boolean;
        decorative?: boolean;
    }

    let {value, counted = false, decorative = false}: Props = $props();

    const PIPS: Record<number, [number, number][]> = {
        1: [[1, 1]],
        2: [[0, 0], [2, 2]],
        3: [[0, 0], [1, 1], [2, 2]],
        4: [[0, 0], [2, 0], [0, 2], [2, 2]],
        5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
        6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
    };

    const label = $derived(value === null ? 'hidden die' : `${value}${counted ? ', counted' : ''}`);
</script>

<svg aria-hidden={decorative || undefined} aria-label={decorative ? undefined : label} class="die" class:counted
     class:hidden={value === null} focusable="false" role={decorative ? undefined : 'img'} viewBox="0 0 30 30">
    <rect height="27" rx="5" width="27" x="1.5" y="1.5"/>
    {#if value === null}
        <text x="15" y="20.5">?</text>
    {:else}
        {#each PIPS[value] as [column, row] (`${column}-${row}`)}
            <circle cx={7 + column * 8} cy={7 + row * 8} r="2.6"/>
        {/each}
    {/if}
</svg>

<style>
    .die {
        display: block;
        width: var(--die-size, 36px);
        height: var(--die-size, 36px);
        flex-shrink: 0;
    }

    rect {
        fill: var(--color-white);
        stroke: var(--color-black);
        stroke-width: 1.5;
    }

    circle {
        fill: var(--color-black);
    }

    text {
        fill: var(--color-gray);
        font-family: var(--font-main);
        font-size: 15px;
        font-weight: 600;
        text-anchor: middle;
    }

    .hidden rect {
        fill: var(--color-light-gray);
        stroke: var(--color-gray);
        stroke-dasharray: 3 2;
    }

    .counted rect {
        fill: var(--color-accent-light);
        stroke: var(--color-accent);
        stroke-width: 3.5;
    }
</style>
