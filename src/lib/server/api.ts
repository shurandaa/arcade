import { API_URL } from '$app/env/private';

/** An error response from arcade-api, or a network failure (status 503). */
export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string,
		readonly issues: { path: string; message: string }[] = []
	) {
		super(message);
	}
}

interface ApiOptions {
	method?: 'GET' | 'POST';
	token?: string | null;
	body?: unknown;
	/** SvelteKit's `fetch` from a load function or action, when available. */
	fetch?: typeof fetch;
}

/**
 * Calls arcade-api from the SvelteKit server. The browser never talks to the
 * API directly: the session token lives in an httpOnly cookie and is passed on
 * here as a bearer token.
 */
export async function api<T>(
	path: string,
	{ method = 'GET', token, body, fetch: f = fetch }: ApiOptions = {}
): Promise<T> {
	let res: Response;
	try {
		res = await f(`${API_URL}${path}`, {
			method,
			headers: {
				accept: 'application/json',
				...(body !== undefined ? { 'content-type': 'application/json' } : {}),
				...(token ? { authorization: `Bearer ${token}` } : {})
			},
			body: body === undefined ? undefined : JSON.stringify(body),
			signal: AbortSignal.timeout(60_000)
		});
	} catch {
		// Render's free tier sleeps when idle, so the first request after a while can be slow or fail.
		throw new ApiError(
			503,
			'The game server is not responding. It may be waking up, so try again in a moment.'
		);
	}

	const data = await res.json().catch(() => ({}));
	if (!res.ok) {
		throw new ApiError(
			res.status,
			data.error ?? `Request failed (${res.status})`,
			data.issues ?? []
		);
	}
	return data as T;
}
