import { redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.ts';
import { failFrom, field, safeNext } from '#lib/server/forms.ts';
import { setSessionCookie } from '#lib/server/session.ts';
import type { User } from '#lib/battleship/types.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, safeNext(url.searchParams.get('next')));
	return { next: url.searchParams.get('next') ?? '' };
};

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const form = await request.formData();
		const email = field(form, 'email');
		let session: { user: User; token: string; expiresAt: string };
		try {
			session = await api('/api/auth/login', {
				method: 'POST',
				body: { email, password: String(form.get('password') ?? '') }
			});
		} catch (error) {
			return failFrom(error, { email });
		}
		setSessionCookie(cookies, session.token, session.expiresAt);
		redirect(303, safeNext(String(form.get('next') ?? url.searchParams.get('next') ?? '')));
	}
};
