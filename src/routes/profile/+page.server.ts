import { fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.ts';
import { readAvatar, uploadAvatar } from '#lib/server/avatar.ts';
import { failFrom, field, type FormFailure } from '#lib/server/forms.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (!locals.user) redirect(303, '/login?next=/profile');
	return {
		email: locals.user.email,
		avatarFailed: url.searchParams.get('avatar') === 'failed'
	};
};

const failure = (status: number, message: string, field: string) =>
	fail(status, {
		message,
		fieldErrors: { [field]: message } as Record<string, string>
	} satisfies FormFailure);

export const actions: Actions = {
	name: async ({ request, locals, fetch }) => {
		if (!locals.token) return failure(401, 'Log in again to change your profile.', 'displayName');
		const displayName = field(await request.formData(), 'displayName');
		try {
			await api('/api/users/me', {
				method: 'PATCH',
				token: locals.token,
				body: { displayName },
				fetch
			});
		} catch (error) {
			return failFrom(error, { displayName });
		}
		return { saved: 'name' as const };
	},
	avatar: async ({ request, locals, fetch }) => {
		if (!locals.token) return failure(401, 'Log in again to change your avatar.', 'avatar');
		const { file, error } = readAvatar(await request.formData());
		if (error) return failure(400, error, 'avatar');
		if (!file) return failure(400, 'Choose a picture first.', 'avatar');
		try {
			await uploadAvatar(locals.token, file, fetch);
		} catch (e) {
			const result = failFrom(e);
			// Show API validation messages next to the picker.
			result.data.fieldErrors = { avatar: result.data.message };
			return result;
		}
		return { saved: 'avatar' as const };
	},
	removeAvatar: async ({ locals, fetch }) => {
		if (!locals.token) return failure(401, 'Log in again to change your avatar.', 'avatar');
		try {
			await api('/api/users/me/avatar', { method: 'DELETE', token: locals.token, fetch });
		} catch (error) {
			return failFrom(error);
		}
		return { saved: 'removed' as const };
	}
};
