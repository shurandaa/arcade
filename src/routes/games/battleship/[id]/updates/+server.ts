import { json } from '@sveltejs/kit';
import type { GameView } from '#lib/battleship/types.ts';
import { api, ApiError } from '#lib/server/api.ts';
import type { RequestHandler } from './$types';

/**
 * Polling endpoint: tells the game page when the game last changed, without
 * sending the boards. The page reloads its data only when this changes.
 */
export const GET: RequestHandler = async ({ params, locals, fetch }) => {
	if (!/^[a-f0-9]{24}$/.test(params.id)) return json({ error: 'Not found' }, { status: 404 });
	try {
		const { game } = await api<{ game: GameView }>(`/api/games/${params.id}`, {
			token: locals.token,
			fetch
		});
		return json(
			{ updatedAt: game.updatedAt, moves: game.moves, status: game.status },
			{ headers: { 'cache-control': 'no-store' } }
		);
	} catch (e) {
		if (e instanceof ApiError) return json({ error: e.message }, { status: e.status });
		throw e;
	}
};
