import type { Handle } from '@sveltejs/kit/hooks';
import type { User } from '#lib/battleship/types.ts';
import { api, ApiError } from '#lib/server/api.ts';
import { clearSessionCookie, SESSION_COOKIE } from '#lib/server/session.ts';

/** Looks up the logged-in user once per request, so every load function and action can use it. */
export const handle: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE) ?? null;
	event.locals.token = token;
	event.locals.user = null;

	if (token) {
		try {
			event.locals.user = (await api<{ user: User }>('/api/auth/me', { token })).user;
		} catch (error) {
			if (error instanceof ApiError && error.status === 401) {
				// The session expired or was logged out elsewhere.
				clearSessionCookie(event.cookies);
				event.locals.token = null;
			}
			// Other failures (API asleep) leave the cookie alone; pages that need the API show their own error.
		}
	}

	return resolve(event);
};
