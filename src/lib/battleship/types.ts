import type { BattleshipBoard } from '@shurandaa/arcade-core';

/** Shapes returned by arcade-api. See the API README for every field. */
export interface User {
	id: string;
	email: string;
	displayName: string;
	createdAt: string;
	avatarVersion: number | null;
}

/** Who a player is, enough to draw their name and avatar. */
export interface PlayerIdentity {
	kind: PlayerKind;
	displayName: string | null;
	userId: string | null;
	avatarVersion: number | null;
}

export type Seat = 0 | 1;
export type GameStatus = 'waiting' | 'active' | 'finished';
export type PlayerKind = 'human' | 'ai' | 'open';

export interface LastShot {
	by: Seat;
	x: number;
	y: number;
	result: 'hit' | 'miss';
	sunk: string | null;
}

export interface PlayerView extends PlayerIdentity {
	seat: Seat;
	isYou: boolean;
	board: BattleshipBoard | null;
}

export interface GameView {
	id: string;
	status: GameStatus;
	vsAi: boolean;
	you: Seat | null;
	turn: Seat | null;
	winner: Seat | null;
	moves: number;
	lastShot: LastShot | null;
	players: [PlayerView, PlayerView];
	createdAt: string;
	updatedAt: string;
	finishedAt: string | null;
}

export interface GameSummary {
	id: string;
	status: GameStatus;
	vsAi: boolean;
	you: Seat | null;
	turn: Seat | null;
	winner: Seat | null;
	moves: number;
	players: (PlayerIdentity & { seat: Seat })[];
	updatedAt: string;
}

export interface GameLists {
	waiting: GameSummary[];
	mine: GameSummary[];
	finished: GameSummary[];
}
