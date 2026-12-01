import type { GameSummary, GameView, Seat } from './types.ts';

const nameOf = (game: GameSummary | GameView, seat: Seat) =>
	game.players[seat].displayName ?? 'Open seat';

/** The other seat's name from the viewer's side, or both names for spectators. */
export function matchup(game: GameSummary | GameView): string {
	if (game.you === null)
		return `${nameOf(game, 0)} vs ${game.players[1].kind === 'open' ? 'open seat' : nameOf(game, 1)}`;
	const other = game.players[(1 - game.you) as Seat];
	return other.kind === 'open' ? 'Waiting for an opponent' : `vs ${other.displayName}`;
}

/** A short status for lists, from the viewer's side. */
export function statusText(game: GameSummary | GameView): string {
	if (game.status === 'waiting')
		return game.you === null ? 'Waiting for a second player' : 'Waiting for an opponent';
	if (game.status === 'finished') {
		if (game.you === null) return `${nameOf(game, game.winner ?? 0)} won`;
		return game.winner === game.you ? 'You won' : 'You lost';
	}
	if (game.you === null) return `${nameOf(game, game.turn ?? 0)} to fire`;
	return game.turn === game.you ? 'Your turn' : 'Their turn';
}

export const isYourTurn = (game: GameSummary | GameView) =>
	game.status === 'active' && game.you !== null && game.turn === game.you;
