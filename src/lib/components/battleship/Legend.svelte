<script lang="ts">
    import type {CellKind} from '#lib/types/battleship.js';
    import BoardCell from './BoardCell.svelte';

    const ITEMS: { kind: CellKind; label: string }[] = [
        {kind: 'water', label: 'Not fired at'},
        {kind: 'ship', label: 'Ship'},
        {kind: 'target', label: 'Firing'},
        {kind: 'miss', label: 'Miss'},
        {kind: 'hit', label: 'Hit'},
        {kind: 'sunk', label: 'Sunk ship'},
    ];
</script>

<section class="legend">
    <h2>Legend</h2>
    <ul>
        {#each ITEMS as item (item.kind)}
            <li>
                <span class="swatch"><BoardCell kind={item.kind}/></span>
                {item.label}
            </li>
        {/each}
    </ul>
</section>

<style>
    ul {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-sm) var(--space-lg);
        max-width: none;
        padding: 0;
        list-style: none;
    }

    li {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        margin: 0;
        font-size: var(--font-size-sm);
    }

    .swatch {
        display: block;
        width: 28px;
        border: 1px solid var(--color-black);
    }
</style>
