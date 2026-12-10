import type {LiarsDiceGame} from '@honglinwei/arcade-core';

export interface LiarsDiceLists {
    waiting: LiarsDiceGame[];
    mine: LiarsDiceGame[];
    playing: LiarsDiceGame[];
    finished: LiarsDiceGame[];
}
