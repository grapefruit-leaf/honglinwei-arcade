import type {BattleshipBoard} from '@honglinwei/arcade-core';

export interface User {
    id: number;
    email: string;
    username: string;
}

export type GameStatus = 'waiting' | 'playing' | 'finished';

export interface Player {
    id: number | null;
    username: string;
    board?: BattleshipBoard;
}

export interface Game {
    id: number;
    status: GameStatus;
    players: Player[];
    turn: number | null;
    winner: number | null;
}

export interface GameLists {
    waiting: Game[];
    mine: Game[];
    finished: Game[];
}

export type ShotKind = 'hit' | 'miss' | 'sunk' | 'target';

export type CellKind = ShotKind | 'water' | 'ship';
