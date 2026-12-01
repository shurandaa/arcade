import { ApiError } from './api.ts';

export type Result<T> = { ok: true; value: T } | { ok: false; status: number; message: string };

/**
 * Wraps an API call for streaming from a load function. A rejected promise
 * would lose its message in production, so failures resolve to a plain
 * `{ ok: false }` object that the page can show.
 */
export async function settle<T>(promise: Promise<T>): Promise<Result<T>> {
	try {
		return { ok: true, value: await promise };
	} catch (error) {
		if (error instanceof ApiError)
			return { ok: false, status: error.status, message: error.message };
		console.error(error);
		return { ok: false, status: 500, message: 'Something went wrong while loading.' };
	}
}
