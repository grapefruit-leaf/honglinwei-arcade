<script lang="ts">
    import {enhance, type SubmitFunction} from '$app/forms';
    import Button from '#lib/components/ui/Button.svelte';

    interface Props {
        submitLabel: string;
        pendingLabel: string;
        newPassword?: boolean;
        email?: string;
        error?: string;
    }

    let {submitLabel, pendingLabel, newPassword = false, email = '', error}: Props = $props();

    let pending = $state(false);

    const submit: SubmitFunction = () => {
        pending = true;
        return async ({update}) => {
            await update();
            pending = false;
        };
    };
</script>

<form method="POST" use:enhance={submit}>
    {#if error}
        <p class="error" role="alert">{error}</p>
    {/if}

    <div class="field">
        <label for="email">Email</label>
        <input autocomplete="email" id="email" name="email" required type="email" value={email}/>
    </div>

    <div class="field">
        <label for="password">Password</label>
        {#if newPassword}
            <p class="hint" id="password-hint">At least 8 characters.</p>
        {/if}
        <input
                aria-describedby={newPassword ? 'password-hint' : undefined}
                autocomplete={newPassword ? 'new-password' : 'current-password'}
                id="password"
                maxlength="72"
                minlength={newPassword ? 8 : undefined}
                name="password"
                required
                type="password"
        />
    </div>

    <Button disabled={pending} primary type="submit">{pending ? pendingLabel : submitLabel}</Button>
</form>

<style>
    form {
        max-width: 360px;
    }

    .field {
        margin-bottom: var(--space-md);
    }

    label {
        display: block;
        font-weight: 600;
    }

    .hint {
        margin: 0;
        color: var(--color-gray);
        font-size: var(--font-size-sm);
    }

    input {
        width: 100%;
        min-height: 44px;
        padding: var(--space-sm);
        border: 1px solid var(--color-gray);
        border-radius: 4px;
        color: var(--color-text);
        font-family: inherit;
        font-size: var(--font-size-sm);
    }
</style>
