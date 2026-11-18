<script lang="ts">
    import {resolve} from '$app/paths';
    import AuthForm from '#lib/components/auth/AuthForm.svelte';
    import type {PageProps} from './$types';

    let {form}: PageProps = $props();
</script>

<svelte:head>
    <title>Register | Honglin Wei</title>
    <meta content="Create an account to play Battleship" name="description"/>
</svelte:head>

<section>
    <h1>Register</h1>
    <p>Create an account with your email and a password. Your username is the part of your email before the @.</p>
    <AuthForm email={form?.email} error={form?.error} newPassword pendingLabel="Creating account…"
              submitLabel="Create account"/>
    <p class="switch">Already have an account? <a class="standalone-link" href={resolve('/login')}>Log in</a></p>
</section>

<style>
    .switch {
        margin-top: var(--space-lg);
    }
</style>
