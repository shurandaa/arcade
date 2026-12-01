import type { LayoutServerLoad } from './$types';

// Only public fields go to the browser; the session token stays on the server.
export const load: LayoutServerLoad = ({ locals }) => ({
	user: locals.user
		? {
				id: locals.user.id,
				displayName: locals.user.displayName,
				avatarVersion: locals.user.avatarVersion
			}
		: null
});
