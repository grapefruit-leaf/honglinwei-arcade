<script lang="ts">
    import type {HTMLButtonAttributes} from 'svelte/elements';
    import type {CellKind} from '#lib/types/battleship.js';
    import ShotIcon from './ShotIcon.svelte';

    interface Props extends HTMLButtonAttributes {
        kind: CellKind;
        label?: string;
        fresh?: boolean;
        button?: boolean;
    }

    let {kind, label = '', fresh = false, button = false, ...attributes}: Props = $props();
</script>

{#snippet icon()}
    {#if kind !== 'water' && kind !== 'ship'}
        <ShotIcon {fresh} {kind}/>
    {/if}
{/snippet}

{#if button}
    <button {...attributes} aria-label={label} class="cell {kind}" type="submit">
        {@render icon()}
    </button>
{:else}
    <span class="cell {kind}">
        {@render icon()}
        {#if label}
            <span class="visually-hidden">{label}</span>
        {/if}
    </span>
{/if}

<style>
    .cell {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        aspect-ratio: 1;
        margin: 0;
        padding: 0;
        border: none;
        border-radius: 0;
        background-color: var(--color-white);
        color: var(--color-text);
        font: inherit;
    }

    button.cell {
        cursor: crosshair;
        transition: background-color 0.2s;
    }

    button.cell[aria-disabled='true'] {
        cursor: default;
    }

    button.cell:not([aria-disabled='true']):hover,
    button.cell:focus-visible {
        background-color: var(--color-accent-light);
    }

    button.cell:focus-visible {
        position: relative;
        z-index: 1;
        outline: 3px solid var(--color-accent);
        outline-offset: -3px;
    }

    .ship {
        background-color: var(--color-ship);
    }

    .miss {
        color: var(--color-gray);
    }

    .hit {
        background-color: var(--color-hit-light);
        color: var(--color-hit);
    }

    .sunk {
        background-color: var(--color-text);
        color: var(--color-white);
    }

    .target {
        background-color: var(--color-accent-light);
        color: var(--color-accent);
    }
</style>
