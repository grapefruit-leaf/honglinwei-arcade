import type {User} from '#lib/types/battleship.js';

declare global {
    namespace App {
        interface Locals {
            user: User | null;
            token: string | null;
        }

        interface PageData {
            user: User | null;
        }
    }
}

export {};
