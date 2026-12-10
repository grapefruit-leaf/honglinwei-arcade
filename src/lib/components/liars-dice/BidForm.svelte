<script lang="ts">
    import {BID_FACES, isHigherBid, isValidBid, type Bid} from '@honglinwei/arcade-core';
    import Button from '#lib/components/ui/Button.svelte';
    import {describeBid, faceName, smallestRaise} from '#lib/utils/liarsDice.js';
    import Die from './Die.svelte';

    interface Props {
        current: Bid | null;
        totalDice: number;
        onbid: (bid: Bid) => void;
        onchallenge: () => void;
    }

    let {current, totalDice, onbid, onchallenge}: Props = $props();

    const raiseQuantity = $derived(smallestRaise(current).quantity);
    const raiseFace = $derived(smallestRaise(current).face);
    let quantity = $derived(raiseQuantity);
    let face = $derived(raiseFace);
    let problem = $state<string | null>(null);

    const bid = $derived({quantity: Number(quantity), face});

    function submit(event: SubmitEvent) {
        event.preventDefault();
        if (!isValidBid(bid, totalDice)) {
            problem = `Bid a whole number of dice from 1 to ${totalDice}.`;
        } else if (!isHigherBid(bid, current)) {
            problem = 'That doesn’t raise the bid. Bid more dice, or as many of a higher face.';
        } else {
            problem = null;
            onbid(bid);
        }
    }
</script>

<form class="bid-form" onsubmit={submit}>
    <div class="field">
        <label for="quantity">How many dice</label>
        <input aria-describedby="bid-rule" bind:value={quantity} id="quantity" inputmode="numeric" max={totalDice}
               min="1" required type="number"/>
    </div>

    <fieldset class="faces">
        <legend>Showing</legend>
        {#each BID_FACES as value (value)}
            <label class="face">
                <input bind:group={face} class="visually-hidden" name="face" type="radio" {value}/>
                <Die decorative {value}/>
                <span class="visually-hidden">{faceName(value)}</span>
            </label>
        {/each}
    </fieldset>

    <p class="hint" id="bid-rule">
        {#if current}
            Beat {describeBid(current)}: bid more dice, or {current.quantity} of a higher face. Ones are wild.
        {:else}
            You open the round, so any bid goes. Ones are wild and count as every face.
        {/if}
    </p>
    {#if problem}
        <p class="error" role="alert">{problem}</p>
    {/if}

    <div class="actions">
        <Button primary type="submit">
            Bid {isValidBid(bid, totalDice) ? describeBid(bid) : ''}
        </Button>
        {#if current}
            <Button onclick={onchallenge}>Call liar on {describeBid(current)}</Button>
        {/if}
    </div>
</form>

<style>
    .bid-form {
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
        padding: var(--space-md);
        border: 1px solid var(--color-border);
        border-radius: 4px;
    }

    .field,
    .faces {
        margin: 0;
    }

    label,
    legend {
        font-weight: 600;
    }

    #quantity {
        display: block;
        width: 10ch;
        min-height: 44px;
        padding: var(--space-sm);
        border: 1px solid var(--color-gray);
        border-radius: 4px;
        color: var(--color-text);
        font-family: inherit;
        font-size: var(--font-size-sm);
    }

    .faces {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-sm);
        padding: 0;
        border: none;
    }

    .faces legend {
        margin-bottom: var(--space-xs);
        padding: 0;
    }

    .face {
        --die-size: 34px;
        padding: 2px;
        border: 3px solid transparent;
        border-radius: 8px;
        cursor: pointer;
    }

    .face:has(input:checked) {
        border-color: var(--color-black);
    }

    .face:has(input:focus-visible) {
        outline: 3px solid var(--color-accent);
        outline-offset: 2px;
    }

    .hint {
        margin: 0;
        color: var(--color-gray);
        font-size: var(--font-size-sm);
    }

    .error {
        margin: 0;
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-sm);
    }
</style>
