<script lang="ts">
    import type {ShotKind} from '#lib/types/battleship.js';

    interface Props {
        kind: ShotKind;
        fresh?: boolean;
    }

    let {kind, fresh = false}: Props = $props();
</script>

<svg aria-hidden="true" class={kind} class:fresh focusable="false" viewBox="0 0 24 24">
    {#if kind === 'miss'}
        <circle cx="12" cy="12" r="5"/>
    {:else if kind === 'hit'}
        <path d="M5 5 19 19M19 5 5 19"/>
    {:else if kind === 'sunk'}
        <rect height="18" width="18" x="3" y="3"/>
        <path d="M7 7 17 17M17 7 7 17"/>
    {:else}
        <circle cx="12" cy="12" r="6"/>
        <path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>
    {/if}
</svg>

<style>
    svg {
        width: 70%;
        height: 70%;
        fill: none;
        stroke: currentColor;
        stroke-linecap: round;
        stroke-width: 3;
    }

    .miss,
    .target,
    .sunk {
        stroke-width: 2.5;
    }

    .target {
        animation: aim 0.6s ease-in-out infinite alternate;
    }

    .fresh.hit,
    .fresh.sunk {
        animation: blast 500ms ease-out;
    }

    .fresh.miss {
        animation: splash 600ms ease-out;
    }

    @keyframes blast {
        from {
            opacity: 0;
            rotate: -90deg;
            scale: 0.2;
        }

        60% {
            scale: 1.3;
        }

        to {
            opacity: 1;
            rotate: 0deg;
            scale: 1;
        }
    }

    @keyframes splash {
        from {
            opacity: 0;
            scale: 0;
        }

        50% {
            opacity: 0.6;
            scale: 1.6;
        }

        to {
            opacity: 1;
            scale: 1;
        }
    }

    @keyframes aim {
        from {
            scale: 0.8;
        }

        to {
            scale: 1.05;
        }
    }
</style>
