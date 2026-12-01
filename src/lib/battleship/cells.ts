import {
	FLEET,
	isShipSunk,
	shipAt,
	shotAt,
	type BattleshipBoard,
	type ShipType
} from '@shurandaa/arcade-core';

export const COLUMNS = 'ABCDEFGHIJ';

/** "B7" for x = 1, y = 6. */
export const cellName = (x: number, y: number) => `${COLUMNS[x]}${y + 1}`;

export type CellState = 'empty' | 'ship' | 'miss' | 'hit' | 'sunk';

export const SHIP_NAMES: Record<ShipType, string> = {
	carrier: 'Carrier',
	battleship: 'Battleship',
	cruiser: 'Cruiser',
	submarine: 'Submarine',
	destroyer: 'Destroyer'
};

const STATE_LABELS: Record<CellState, string> = {
	empty: 'open water',
	ship: 'your ship',
	miss: 'miss',
	hit: 'hit',
	sunk: 'sunk'
};

export interface Cell {
	x: number;
	y: number;
	name: string;
	state: CellState;
	/** The ship on this cell, when the viewer can see it. */
	ship: ShipType | null;
	label: string;
}

/** Works out what to draw in each cell. Uses only what's on the board the viewer received. */
export function boardCells(board: BattleshipBoard): Cell[][] {
	return Array.from({ length: board.size }, (_, y) =>
		Array.from({ length: board.size }, (_, x) => {
			const ship = shipAt(board, x, y);
			const shot = shotAt(board, x, y);
			let state: CellState = 'empty';
			if (shot?.result === 'miss') state = 'miss';
			else if (shot && ship && isShipSunk(board, ship)) state = 'sunk';
			else if (shot) state = 'hit';
			else if (ship) state = 'ship';
			const shipName = ship ? SHIP_NAMES[ship.type].toLowerCase() : '';
			const label =
				state === 'sunk'
					? `sunk ${shipName}`
					: state === 'ship'
						? `your ${shipName}`
						: STATE_LABELS[state];
			return { x, y, name: cellName(x, y), state, ship: ship?.type ?? null, label };
		})
	);
}

/** Each ship in the fleet and whether it has been sunk. Works on a board with hidden ships too. */
export function fleetStatus(board: BattleshipBoard) {
	return FLEET.map(({ type, length }) => {
		const ship = board.ships.find((s) => s.type === type);
		return { type, length, name: SHIP_NAMES[type], sunk: ship ? isShipSunk(board, ship) : false };
	});
}
