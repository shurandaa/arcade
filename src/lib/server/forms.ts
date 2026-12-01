import { fail } from '@sveltejs/kit';
import { ApiError } from './api.ts';

/** Reads a text field from form data, trimmed. Missing fields become ''. */
export const field = (form: FormData, name: string) => String(form.get(name) ?? '').trim();

export interface FormFailure {
	message: string;
	fieldErrors: Record<string, string>;
	email?: string;
	displayName?: string;
}

/**
 * Turns an API error into a form failure with the same status, so the page can
 * show the message next to the form. `values` are sent back to refill fields.
 */
export function failFrom(error: unknown, values: Pick<FormFailure, 'email' | 'displayName'> = {}) {
	if (error instanceof ApiError) {
		const fieldErrors: Record<string, string> = Object.fromEntries(
			error.issues.map((issue) => [issue.path, issue.message])
		);
		return fail(error.status, {
			message: error.message,
			fieldErrors,
			...values
		} satisfies FormFailure);
	}
	throw error;
}

/** Only same-site paths, so `?next=` can't send people to another site. */
export const safeNext = (value: string | null) =>
	value && /^\/(?![/\\])/.test(value) ? value : '/games/battleship';
