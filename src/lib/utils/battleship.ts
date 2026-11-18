import {isSunk, shipAt, type BattleshipBoard} from '@honglinwei/arcade-core';
import type {Game} from '#lib/types/battleship.js';

export const COLUMNS = 'ABCDEFGHIJ';

export function squareName(x: number, y: number): string {
    return `${COLUMNS[x]}${y + 1}`;
}

export function seatOf(game: Game, userId: number | undefined): number {
    return userId === undefined ? -1 : game.players.findIndex((player) => player.id === userId);
}

export function playerNames(game: Game): string {
    if (game.status === 'waiting') return `${game.players[0].username} is waiting`;
    return game.players.map((player) => player.username).join(' vs ');
}

export function describeGame(game: Game, userId: number | undefined): string {
    const seat = seatOf(game, userId);
    if (game.status === 'waiting') return seat === -1 ? 'Open to join' : 'Waiting for a second player';
    if (game.status === 'finished') {
        if (seat === -1) return `${game.players[game.winner ?? 0].username} won`;
        return game.winner === seat ? 'You won' : 'You lost';
    }
    if (seat === -1) return 'In progress';
    return game.turn === seat ? 'Your turn' : 'Their turn';
}

export function describeLastShot(board: BattleshipBoard): string | null {
    const shot = board.shots.at(-1);
    if (!shot) return null;
    const ship = shipAt(board, shot.x, shot.y);
    const result = ship && isSunk(board, ship) ? `hit and sank the ${ship.name}` : shot.hit ? 'hit' : 'missed';
    return `${squareName(shot.x, shot.y)}: ${result}`;
}
