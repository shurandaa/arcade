import { fail, redirect } from '@sveltejs/kit';
import type { GameLists, GameView } from '#lib/battleship/types.ts';
import { api } from '#lib/server/api.ts';
import { failFrom } from '#lib/server/forms.ts';
import { settle } from '#lib/server/result.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, fetch }) => ({
	// Not awaited: the page renders right away and shows a loading state until the lists arrive.
	lists: settle(api<GameLists>('/api/games', { token: locals.token, fetch }))
});

export const actions: Actions = {
	create: async ({ locals, fetch }) => {
		if (!locals.user) return fail(401, { message: 'Log in to start a game.' });
		let game: GameView;
		try {
			({ game } = await api<{ game: GameView }>('/api/games', {
				method: 'POST',
				token: locals.token,
				body: {},
				fetch
			}));
		} catch (error) {
			return failFrom(error);
		}
		redirect(303, `/games/battleship/${game.id}`);
	},
	join: async ({ locals, request, fetch }) => {
		if (!locals.user) return fail(401, { message: 'Log in to join a game.' });
		const id = String((await request.formData()).get('gameId') ?? '');
		if (!/^[a-f0-9]{24}$/.test(id)) return fail(400, { message: 'That game id is not valid.' });
		try {
			await api(`/api/games/${id}/players`, {
				method: 'POST',
				token: locals.token,
				body: { kind: 'human' },
				fetch
			});
		} catch (error) {
			return failFrom(error);
		}
		redirect(303, `/games/battleship/${id}`);
	}
};
