import { redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.ts';
import { clearSessionCookie } from '#lib/server/session.ts';
import type { Actions, PageServerLoad } from './$types';

// Logging out is a POST (the form in the header); visiting /logout directly just goes home.
export const load: PageServerLoad = () => redirect(303, '/');

export const actions: Actions = {
	default: async ({ locals, cookies }) => {
		if (locals.token) {
			// End the session on the API, so the token stops working even if it was copied.
			await api('/api/auth/logout', { method: 'POST', token: locals.token }).catch(() => {});
		}
		clearSessionCookie(cookies);
		redirect(303, '/');
	}
};
