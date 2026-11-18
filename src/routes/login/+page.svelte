<script lang="ts">
    import {resolve} from '$app/paths';
    import AuthForm from '#lib/components/auth/AuthForm.svelte';
    import type {PageProps} from './$types';

    let {form}: PageProps = $props();
</script>

<svelte:head>
    <title>Log in | Honglin Wei</title>
    <meta content="Log in to play Battleship" name="description"/>
</svelte:head>

<section>
    <h1>Log in</h1>
    <p>Log in to start, join and play Battleship games.</p>
    <AuthForm email={form?.email} error={form?.error} pendingLabel="Logging in…" submitLabel="Log in"/>
    <p class="switch">New here? <a class="standalone-link" href={resolve('/register')}>Create an account</a></p>
</section>

<style>
    .switch {
        margin-top: var(--space-lg);
    }
</style>
