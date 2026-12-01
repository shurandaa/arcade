import { api } from './api.ts';
import type { User } from '#lib/battleship/types.ts';

const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024;

/**
 * Reads the optional `avatar` file from a form. Returns `null` when none was
 * chosen, or an error message for files the API would reject anyway. The API
 * still checks that the bytes really are an image.
 */
export function readAvatar(form: FormData): { file: File | null; error?: string } {
	const value = form.get('avatar');
	if (!(value instanceof File) || value.size === 0) return { file: null };
	if (!TYPES.includes(value.type))
		return { file: null, error: 'Use a PNG, JPEG, WebP, or GIF image.' };
	if (value.size > MAX_BYTES) return { file: null, error: 'The image must be 2 MB or smaller.' };
	return { file: value };
}

export async function uploadAvatar(token: string, file: File, fetch?: typeof globalThis.fetch) {
	const body = new FormData();
	body.append('avatar', file, file.name || 'avatar');
	return api<{ user: User }>('/api/users/me/avatar', { method: 'PUT', token, body, fetch });
}
