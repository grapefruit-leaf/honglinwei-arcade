<script lang="ts">
    import {resolve} from '$app/paths';
    import {page} from '$app/state';
    import {MAX_CHAT_LENGTH, type ChatMessage} from '@honglinwei/arcade-core';
    import Button from '#lib/components/ui/Button.svelte';
    import {Connection} from '#lib/realtime/connection.svelte.js';
    import type {PageProps} from './$types';

    let {data}: PageProps = $props();

    let messages = $state<ChatMessage[] | null>(null);
    let notice = $state<string | null>(null);
    let text = $state('');
    let connection = $state<Connection | null>(null);

    const loginHref = $derived(`${resolve('/login')}?redirectTo=${encodeURIComponent(page.url.pathname)}`);

    $effect(() => {
        const socket = new Connection({type: 'joinChat', payload: {}}, (message) => {
            if (message.type === 'chatHistory') messages = [...message.payload.messages];
            if (message.type === 'chat') messages = [...(messages ?? []), message.payload];
            if (message.type === 'error') notice = message.payload.message;
        });
        connection = socket;
        return () => socket.close();
    });

    function send(event: SubmitEvent) {
        event.preventDefault();
        if (!text.trim()) return;
        notice = null;
        connection?.send({type: 'chat', payload: {text}});
        text = '';
    }

    function sentAt(iso: string): string {
        return new Date(iso).toLocaleString([], {dateStyle: 'medium', timeStyle: 'short'});
    }
</script>

<svelte:head>
    <title>Chat | Honglin Wei</title>
    <meta content="One chat room for everyone who plays on the site" name="description"/>
</svelte:head>

<section>
    <h1>Chat</h1>
    <p>One room for everyone who plays here. Messages are saved, so they’re still here next time. Newest first.</p>

    {#if data.user}
        <form onsubmit={send}>
            <label for="message">Message</label>
            <div class="row">
                <input autocomplete="off" bind:value={text} id="message" maxlength={MAX_CHAT_LENGTH} required
                       type="text"/>
                <Button disabled={!connection?.connected} primary type="submit">Send</Button>
            </div>
        </form>
    {:else}
        <p><a class="standalone-link" href={loginHref}>Log in to send messages</a></p>
    {/if}
    {#if notice}
        <p class="error" role="alert">{notice}</p>
    {/if}
</section>

<section>
    <h2 class="visually-hidden">Messages</h2>
    {#if messages === null}
        <p class="empty" role="status">Loading messages…</p>
    {:else if messages.length === 0}
        <p class="empty">No messages yet. Say hello!</p>
    {/if}
    <!-- role="log" makes screen readers announce each new message. -->
    <div aria-label="Chat messages" role="log">
        <ol class="messages">
            {#each [...(messages ?? [])].reverse() as message (message.id)}
                <li>
                    <p class="meta">
                        <strong>{message.username}</strong>
                        <time datetime={message.createdAt}>{sentAt(message.createdAt)}</time>
                    </p>
                    <p class="text">{message.text}</p>
                </li>
            {/each}
        </ol>
    </div>
</section>

<style>
    .messages {
        max-width: none;
        padding: 0;
        list-style: none;
    }

    .messages li {
        padding: var(--space-sm) 0;
        border-bottom: 1px solid var(--color-border);
    }

    .meta,
    .text {
        margin: 0;
    }

    .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0 var(--space-sm);
        align-items: baseline;
    }

    time {
        color: var(--color-gray);
        font-size: var(--font-size-xs);
    }

    .text {
        white-space: pre-wrap;
    }

    form {
        max-width: 65ch;
    }

    label {
        display: block;
        font-weight: 600;
    }

    .row {
        display: flex;
        gap: var(--space-sm);
    }

    input {
        flex: 1;
        min-width: 0;
        min-height: 44px;
        padding: var(--space-sm);
        border: 1px solid var(--color-gray);
        border-radius: 4px;
        color: var(--color-text);
        font-family: inherit;
        font-size: var(--font-size-sm);
    }
</style>
