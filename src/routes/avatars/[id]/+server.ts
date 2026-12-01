import { error } from '@sveltejs/kit';
import { apiResponse } from '#lib/server/api.ts';
import type { RequestHandler } from './$types';

/**
 * Serves a user's avatar from the API, so the browser loads images from this
 * site and never talks to the API directly. Links include `?v=<version>`,
 * which changes on every upload, so the image can be cached for a long time.
 */
export const GET: RequestHandler = async ({ params, url, fetch }) => {
	if (!/^[a-f0-9]{24}$/.test(params.id)) error(404, 'No avatar here');
	const res = await apiResponse(`/api/users/${params.id}/avatar`, { fetch });
	if (!res.ok) error(res.status === 400 ? 404 : res.status, 'No avatar here');
	return new Response(res.body, {
		headers: {
			'content-type': res.headers.get('content-type') ?? 'image/webp',
			'cache-control': url.searchParams.has('v')
				? 'public, max-age=31536000, immutable'
				: 'public, max-age=300'
		}
	});
};
