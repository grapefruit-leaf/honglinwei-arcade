<script lang="ts">
    import {countMatching, type Reveal} from '@honglinwei/arcade-core';
    import {describeBid, describeReveal} from '#lib/utils/liarsDice.js';
    import Die from './Die.svelte';

    interface Props {
        reveals: readonly Reveal[];
        names: readonly string[];
    }

    let {reveals, names}: Props = $props();

    const latest = $derived(reveals.at(-1));
    const earlier = $derived(reveals.slice(0, -1).reverse());
</script>

{#if latest}
    <section class="reveals">
        <h2>Challenge {reveals.length}</h2>
        <p>{describeReveal(latest, names)}</p>
        <ul class="hands">
            {#each latest.dice as hand, seat (seat)}
                <li>
                    <span class="name">{names[seat]}</span>
                    {#if hand.length === 0}
                        <span class="empty">No dice</span>
                    {/if}
                    <span class="dice">
                        {#each hand as die, index (index)}
                            <!-- countMatching is the package's rule, so a wild one counts too. -->
                            <Die counted={countMatching([die], latest.bid.face) === 1} value={die}/>
                        {/each}
                    </span>
                </li>
            {/each}
        </ul>
        <p class="hint">Dice with a thick blue frame matched {describeBid(latest.bid)}.</p>

        {#if earlier.length > 0}
            <details>
                <summary>Earlier challenges ({earlier.length})</summary>
                <ol reversed>
                    {#each earlier as reveal, index (index)}
                        <li>{describeReveal(reveal, names)}</li>
                    {/each}
                </ol>
            </details>
        {/if}
    </section>
{/if}

<style>
    .hands {
        max-width: none;
        padding: 0;
        list-style: none;
    }

    .hands li {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-xs) var(--space-sm);
    }

    .name {
        min-width: 8ch;
        font-weight: 600;
    }

    .dice {
        --die-size: 30px;
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-xs);
    }

    .hint {
        color: var(--color-gray);
        font-size: var(--font-size-sm);
    }

    summary {
        padding: 10px 0;
        color: var(--color-accent);
        cursor: pointer;
    }

    details ol {
        font-size: var(--font-size-sm);
    }
</style>
