import type {ClientMessage, ServerMessage} from '@honglinwei/arcade-core';
import {REALTIME_URL} from '$app/env/public';
import {resolve} from '$app/paths';

const MAX_RETRY_MS = 10 * 1000;
const KEEPALIVE_MS = 4 * 60 * 1000;

export class Connection {
    connected = $state(false);
    #socket: WebSocket | null = null;
    #retries = 0;
    #retryTimer: ReturnType<typeof setTimeout> | undefined;
    #closed = false;
    readonly #keepalive: ReturnType<typeof setInterval>;
    readonly #join: ClientMessage;
    readonly #onmessage: (message: ServerMessage) => void;

    constructor(join: ClientMessage, onmessage: (message: ServerMessage) => void) {
        this.#join = join;
        this.#onmessage = onmessage;
        addEventListener('online', this.#reconnect);
        this.#keepalive = setInterval(() => this.send({type: 'ping', payload: {}}), KEEPALIVE_MS);
        this.#open();
    }

    send(message: ClientMessage): void {
        if (this.connected) this.#socket?.send(JSON.stringify(message));
    }

    close(): void {
        this.#closed = true;
        clearTimeout(this.#retryTimer);
        clearInterval(this.#keepalive);
        removeEventListener('online', this.#reconnect);
        this.#socket?.close();
    }

    #open(): void {
        const socket = new WebSocket(REALTIME_URL);
        this.#socket = socket;
        socket.onopen = async () => {
            try {
                const response = await fetch(resolve('/ticket'), {method: 'POST'});
                if (!response.ok) throw new Error('No ticket');
                const {ticket} = (await response.json()) as { ticket: string };
                if (socket !== this.#socket || socket.readyState !== WebSocket.OPEN) return;
                socket.send(JSON.stringify({type: 'auth', payload: {ticket}} satisfies ClientMessage));
                socket.send(JSON.stringify(this.#join));
                this.connected = true;
                this.#retries = 0;
            } catch {
                socket.close();
            }
        };
        socket.onmessage = (event) => this.#onmessage(JSON.parse(event.data) as ServerMessage);
        socket.onclose = () => {
            if (socket !== this.#socket) return;
            this.connected = false;
            if (this.#closed) return;
            const delay = Math.min(1000 * 2 ** this.#retries++, MAX_RETRY_MS);
            this.#retryTimer = setTimeout(() => this.#open(), delay);
        };
    }

    #reconnect = () => {
        clearTimeout(this.#retryTimer);
        this.#retries = 0;
        this.#socket?.close();
        this.#open();
    };
}
