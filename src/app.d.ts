// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { User } from '#lib/battleship/types.ts';

declare global {
	namespace App {
		interface Error {
			message: string;
		}
		interface Locals {
			/** The logged-in user, from `GET /api/auth/me`. */
			user: User | null;
			/** The session token from the httpOnly cookie. Never sent to the browser. */
			token: string | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
