import { error, fail } from '@sveltejs/kit';
import type { GameView, LastShot } from '#lib/battleship/types.ts';
import { api, ApiError } from '#lib/server/api.ts';
import { failFrom } from '#lib/server/forms.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals, fetch, depends }) => {
	// Polling calls invalidate('battleship:game') to rerun just this load.
	depends('battleship:game');
	if (!/^[a-f0-9]{24}$/.test(params.id)) error(404, 'There is no game at this address.');
	try {
		const { game } = await api<{ game: GameView }>(`/api/games/${params.id}`, {
			token: locals.token,
			fetch
		});
		return { game, loggedIn: locals.user !== null };
	} catch (e) {
		if (e instanceof ApiError) error(e.status, e.message);
		throw e;
	}
};

export const actions: Actions = {
	shoot: async ({ params, locals, request, fetch }) => {
		const [x, y] = String((await request.formData()).get('cell') ?? '')
			.split(',')
			.map(Number);
		if (!Number.isInteger(x) || !Number.isInteger(y))
			return fail(400, { message: 'Pick a cell to fire at.' });
		try {
			const result = await api<{ shot: LastShot; aiShot: LastShot | null }>(
				`/api/games/${params.id}/shots`,
				{
					method: 'POST',
					token: locals.token,
					body: { x, y },
					fetch
				}
			);
			return { shot: result.shot, aiShot: result.aiShot };
		} catch (e) {
			return failFrom(e);
		}
	},
	join: async ({ params, locals, fetch }) => {
		try {
			await api(`/api/games/${params.id}/players`, {
				method: 'POST',
				token: locals.token,
				body: { kind: 'human' },
				fetch
			});
		} catch (e) {
			return failFrom(e);
		}
	},
	challengeAi: async ({ params, locals, fetch }) => {
		try {
			await api(`/api/games/${params.id}/players`, {
				method: 'POST',
				token: locals.token,
				body: { kind: 'ai' },
				fetch
			});
		} catch (e) {
			return failFrom(e);
		}
	}
};
