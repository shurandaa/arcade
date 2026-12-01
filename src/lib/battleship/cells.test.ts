import { describe, expect, it } from 'vitest';
import { createEmptyBoard, hideUnsunkShips, placeShip, updateBoard } from '@shurandaa/arcade-core';
import { boardCells, cellName, fleetStatus } from './cells.ts';
import { statusText } from './status.ts';
import type { GameSummary } from './types.ts';

const board = updateBoard(
	updateBoard(
		updateBoard(
			placeShip(
				placeShip(createEmptyBoard(), {
					type: 'destroyer',
					length: 2,
					x: 0,
					y: 0,
					orientation: 'horizontal'
				}),
				{
					type: 'cruiser',
					length: 3,
					x: 5,
					y: 5,
					orientation: 'vertical'
				}
			),
			0,
			0
		),
		1,
		0
	),
	5,
	5
);

describe('boardCells', () => {
	it('names cells like A1 and marks each state', () => {
		expect(cellName(1, 6)).toBe('B7');
		const cells = boardCells(board);
		expect(cells[0][0]).toMatchObject({ name: 'A1', state: 'sunk', label: 'sunk destroyer' });
		expect(cells[5][5].state).toBe('hit');
		expect(cells[6][5].state).toBe('ship');
		expect(cells[9][9].state).toBe('empty');
	});

	it('only shows sunk ships on the opponent view', () => {
		const cells = boardCells(hideUnsunkShips(board));
		expect(cells[0][0].state).toBe('sunk');
		expect(cells[5][5].state).toBe('hit');
		expect(cells[6][5].state).toBe('empty');
	});
});

describe('fleetStatus', () => {
	it('lists the whole fleet with sunk ships marked', () => {
		const fleet = fleetStatus(hideUnsunkShips(board));
		expect(fleet).toHaveLength(5);
		expect(fleet.filter((s) => s.sunk).map((s) => s.type)).toEqual(['destroyer']);
	});
});

describe('statusText', () => {
	const game: GameSummary = {
		id: 'x',
		status: 'active',
		vsAi: false,
		you: 0,
		turn: 0,
		winner: null,
		moves: 0,
		players: [
			{ seat: 0, kind: 'human', displayName: 'Ada', userId: null, avatarVersion: null },
			{ seat: 1, kind: 'human', displayName: 'Bo', userId: null, avatarVersion: null }
		],
		updatedAt: ''
	};

	it('speaks from the viewer’s side', () => {
		expect(statusText(game)).toBe('Your turn');
		expect(statusText({ ...game, turn: 1 })).toBe('Their turn');
		expect(statusText({ ...game, status: 'finished', winner: 1 })).toBe('You lost');
		expect(statusText({ ...game, you: null, status: 'finished', winner: 1 })).toBe('Bo won');
	});
});
