import { json } from '@sveltejs/kit';
import type { GameLists } from '#lib/battleship/types.ts';
import { api, ApiError } from '#lib/server/api.ts';
import type { RequestHandler } from './$types';

/** Polling endpoint for the lobby: the same lists as the page load, as JSON. */
export const GET: RequestHandler = async ({ locals, fetch }) => {
	try {
		const lists = await api<GameLists>('/api/games', { token: locals.token, fetch });
		return json(lists, { headers: { 'cache-control': 'no-store' } });
	} catch (e) {
		if (e instanceof ApiError) return json({ error: e.message }, { status: e.status });
		throw e;
	}
};
