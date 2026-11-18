<script lang="ts">
    import {type BattleshipBoard, BOARD_SIZE, isSunk, isValidShot, shipAt} from '@honglinwei/arcade-core';
    import type {CellKind} from '#lib/types/battleship.js';
    import {COLUMNS, squareName} from '#lib/utils/battleship.js';
    import BoardCell from './BoardCell.svelte';

    interface Props {
        board: BattleshipBoard;
        caption: string;
        targetable?: boolean;
        ready?: boolean;
        target?: { x: number; y: number } | null;
    }

    let {board, caption, targetable = false, ready = false, target = null}: Props = $props();

    const INDEXES = Array.from({length: BOARD_SIZE}, (_, index) => index);
    const KEY_STEPS: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
    };

    let active = $state({x: 0, y: 0});
    const latest = $derived(board.shots.at(-1));

    function kindAt(x: number, y: number): CellKind {
        const ship = shipAt(board, x, y);
        if (ship && isSunk(board, ship)) return 'sunk';
        const shot = board.shots.find((cell) => cell.x === x && cell.y === y);
        if (shot) return shot.hit ? 'hit' : 'miss';
        if (target?.x === x && target.y === y) return 'target';
        return ship ? 'ship' : 'water';
    }

    function labelFor(x: number, y: number, kind: CellKind): string {
        const ship = shipAt(board, x, y)?.name ?? '';
        const words: Record<CellKind, string> = {
            water: targetable ? 'not fired at' : 'open water',
            ship,
            hit: 'hit',
            miss: 'miss',
            sunk: `sunk ${ship}`,
            target: 'firing',
        };
        return `${squareName(x, y)}, ${words[kind]}`;
    }

    function clamp(value: number): number {
        return Math.min(BOARD_SIZE - 1, Math.max(0, value));
    }

    function moveFocus(event: KeyboardEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
        const step = KEY_STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        active = {x: clamp(active.x + step[0]), y: clamp(active.y + step[1])};
        event.currentTarget
            .closest('table')
            ?.querySelector<HTMLButtonElement>(`[data-x="${active.x}"][data-y="${active.y}"]`)
            ?.focus();
    }
</script>

<table class="board">
    <caption class="visually-hidden">{caption}</caption>
    <thead>
    <tr>
        <td></td>
        {#each INDEXES as x (x)}
            <th scope="col">{COLUMNS[x]}</th>
        {/each}
    </tr>
    </thead>
    <tbody>
    {#each INDEXES as y (y)}
        <tr>
            <th scope="row">{y + 1}</th>
            {#each INDEXES as x (x)}
                {@const kind = kindAt(x, y)}
                <td>
                    {#if targetable}
                        <BoardCell
                                aria-disabled={!ready || !isValidShot(board, x, y)}
                                button
                                data-x={x}
                                data-y={y}
                                fresh={latest?.x === x && latest.y === y}
                                {kind}
                                label={labelFor(x, y, kind)}
                                name="cell"
                                onfocus={() => (active = {x, y})}
                                onkeydown={moveFocus}
                                tabindex={active.x === x && active.y === y ? 0 : -1}
                                value="{x},{y}"
                        />
                    {:else}
                        <BoardCell fresh={latest?.x === x && latest.y === y} {kind} label={labelFor(x, y, kind)}/>
                    {/if}
                </td>
            {/each}
        </tr>
    {/each}
    </tbody>
</table>

<style>
    .board {
        width: 100%;
        max-width: 360px;
        border-collapse: collapse;
        table-layout: fixed;
    }

    th {
        padding: 0 0 var(--space-xs);
        color: var(--color-gray);
        font-size: var(--font-size-xs);
        font-weight: 600;
        line-height: 1;
    }

    tbody th {
        width: 1.75em;
        padding: 0 var(--space-xs) 0 0;
        text-align: right;
    }

    thead td {
        width: 1.75em;
    }

    tbody td {
        padding: 0;
        border: 1px solid var(--color-black);
    }
</style>
