import { fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.ts';
import { failFrom, field, type FormFailure } from '#lib/server/forms.ts';
import { setSessionCookie } from '#lib/server/session.ts';
import type { User } from '#lib/battleship/types.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (locals.user) redirect(303, '/games/battleship');
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const form = await request.formData();
		const email = field(form, 'email');
		const displayName = field(form, 'displayName');
		const password = String(form.get('password') ?? '');
		if (password !== String(form.get('confirm') ?? '')) {
			return fail(400, {
				message: 'The passwords do not match',
				fieldErrors: { confirm: 'Passwords do not match' } as Record<string, string>,
				email,
				displayName
			} satisfies FormFailure);
		}
		let session: { user: User; token: string; expiresAt: string };
		try {
			session = await api('/api/auth/signup', {
				method: 'POST',
				body: { email, password, ...(displayName ? { displayName } : {}) }
			});
		} catch (error) {
			return failFrom(error, { email, displayName });
		}
		setSessionCookie(cookies, session.token, session.expiresAt);
		redirect(303, '/games/battleship');
	}
};
